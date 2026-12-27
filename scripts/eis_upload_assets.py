#!/usr/bin/env python3
"""
Soyorin.Work WHU-EIS Asset Uploader & PII Gate
Strictly uploads whitelisted user-authored LaTeX notes/cheatsheets and
public past exam papers / templates to Cloudflare R2 under eis/<course>/<slug>.pdf.

MANDATORY PII GATE:
  - Rejects any filename containing '崔天旭' or '2024302121034'.
  - Scans raw PDF bytes, zlib-decompressed streams, and extracted text
    (via pypdf / fitz if available) for '2024302121034' and UTF-8/UTF-16 '崔天旭'.
"""

import json
import os
import re
import sys
import urllib.request
import zlib
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

REPO_ROOT = Path(r"C:\Users\deepd\Documents\GitHub\Soyorin-Work")
COURSE_ROOT = Path(r"C:\Users\deepd\Desktop\课程")
sys.path.insert(0, str(REPO_ROOT / "scripts"))
import r2_upload  # noqa: E402

# Optional PDF text extractor
_HAS_FITZ = False
_HAS_PYPDF = False
try:
    import fitz  # PyMuPDF
    _HAS_FITZ = True
except Exception:
    try:
        from pypdf import PdfReader
        _HAS_PYPDF = True
    except Exception:
        pass

PII_LITERALS_STR = ["2024302121034", "崔天旭"]
PII_BYTE_PATTERNS = [
    b"2024302121034",
    "崔天旭".encode("utf-8"),
    "崔天旭".encode("utf-16-be"),
    "崔天旭".encode("utf-16-le"),
    "崔天旭".encode("gb18030", errors="ignore"),
]
# Also match UTF-16BE hex string inside PDFs like 5D14592965ED
PII_HEX_STR = "".join(f"{ord(c):04X}" for c in "崔天旭").lower()

# Strictly vetted whitelist:
# (course_id, category, slug, display_title, rel_path_under_COURSE_ROOT, tag)
# category in {'cheatsheet', 'notes_pdf', 'past_exam'}
WHITELIST = [
    # mmp - 数学物理方法
    ("mmp", "notes_pdf", "mmp-master", "数学物理方法完整讲义（LaTeX 精排总册）", r"数学物理方法\master.pdf", "讲义总册"),
    ("mmp", "notes_pdf", "mmp-preface", "数学物理方法 · 序言", r"数学物理方法\序言.pdf", "导读"),

    # emf - 电磁场理论
    ("emf", "notes_pdf", "emf-master", "电磁场理论完整笔记（LaTeX 精排总册）", r"电磁场理论复习\master.pdf", "讲义总册"),
    ("emf", "notes_pdf", "emf-ch1-derivation", "第 1 章 矢量分析与场论推导详注", r"电磁场理论复习\chapter1_derivation.pdf", "推导详注"),
    ("emf", "notes_pdf", "emf-expand-1", "电磁场理论拓展专题（一）", r"电磁场理论复习\expand.pdf", "专题拓展"),
    ("emf", "notes_pdf", "emf-expand-2", "电磁场理论拓展专题（二）", r"电磁场理论复习\expand2.pdf", "专题拓展"),
    ("emf", "cheatsheet", "emf-homework-section", "电磁场理论典型习题与解题梳理", r"电磁场理论复习\homework_section.pdf", "习题梳理"),

    # sensor - 传感器原理及应用
    ("sensor", "notes_pdf", "sensor-notes", "传感器原理复习笔记（完整版）", r"传感器复习\传感器复习笔记.pdf", "复习笔记"),
    ("sensor", "cheatsheet", "sensor-review-summary", "传感器原理考前串讲", r"传感器复习\传感器复习串讲.pdf", "考前串讲"),

    # ml - 机器学习
    ("ml", "notes_pdf", "ml-full", "机器学习完整复习讲义（全册）", r"机器学习复习\ml_full.pdf", "讲义总册"),
    ("ml", "cheatsheet", "ml-review", "机器学习核心框架速览", r"机器学习复习\ml_review.pdf", "核心速览"),
    ("ml", "cheatsheet", "ml-exam-guide", "机器学习期末复习指南", r"机器学习复习\exam_guide.pdf", "复习指南"),
    ("ml", "cheatsheet", "ml-exam-7p", "机器学习 7 页考前浓缩版", r"机器学习复习\exam_7p_v6.pdf", "考前浓缩"),
    ("ml", "cheatsheet", "ml-cheat-final", "机器学习考前速查表（Cheat Sheet 终版）", r"机器学习复习\cheat_final.pdf", "速查表"),
    ("ml", "cheatsheet", "ml-exam-question", "机器学习典型题型与解析汇总", r"机器学习复习\exam_question.pdf", "题型汇编"),
    ("ml", "notes_pdf", "ml-note-vc", "专题讲义：VC 维与泛化误差上界", r"机器学习复习\lecture_note2-VC维泛化误差上界.pdf", "专题讲义"),
    ("ml", "notes_pdf", "ml-note-bayes", "专题讲义：贝叶斯决策理论", r"机器学习复习\lecture_note7-贝叶斯决策.pdf", "专题讲义"),

    # comm - 通信原理
    ("comm", "notes_pdf", "comm-master", "通信原理学习笔记（更新完整版）", r"电子信息_大三上_六门课\01_通信原理\master_updated.pdf", "讲义总册"),
    ("comm", "cheatsheet", "comm-memorize-10", "通信原理 · 考前默写 10 条", r"电子信息_大三上_六门课\01_通信原理\考前默写10条.pdf", "考前默写"),
    ("comm", "cheatsheet", "comm-addendum-7", "通信原理 · 关键补遗 7 条", r"电子信息_大三上_六门课\01_通信原理\补遗7条.pdf", "重点补遗"),
    ("comm", "cheatsheet", "comm-solutions", "通信原理题目解答汇编", r"电子信息_大三上_六门课\01_通信原理\题目解答汇编.pdf", "题解汇编"),
    ("comm", "past_exam", "comm-midterm-answers", "通信原理期中卷参考作答", r"电子信息_大三上_六门课\01_通信原理\期中卷_原题作答.pdf", "期中参考"),

    # dsp - 数字信号处理
    ("dsp", "notes_pdf", "dsp-master", "数字信号处理完整笔记（LaTeX 总册）", r"电子信息_大三上_六门课\03_数字信号处理\master.pdf", "讲义总册"),
    ("dsp", "cheatsheet", "dsp-condensed-87p", "DSP 浓缩讲义（87 页完整版）", r"电子信息_大三上_六门课\03_数字信号处理\DSP浓缩讲义_87页.pdf", "浓缩讲义"),
    ("dsp", "cheatsheet", "dsp-exam-map", "DSP 期末考点地图", r"电子信息_大三上_六门课\03_数字信号处理\DSP期末_考点地图.pdf", "考点地图"),
    ("dsp", "cheatsheet", "dsp-qbank-solutions", "DSP 题库全解", r"电子信息_大三上_六门课\03_数字信号处理\DSP课件题库_全解.pdf", "题库全解"),

    # info - 信息论基础
    ("info", "notes_pdf", "info-master", "信息论基础完整笔记（LaTeX 总册）", r"电子信息_大三上_六门课\07_信息论基础\master.pdf", "讲义总册"),
    ("info", "cheatsheet", "info-midterm-summary", "信息论基础期中整理", r"电子信息_大三上_六门课\07_信息论基础\期中整理.pdf", "期中整理"),

    # mcu - 微处理器与系统设计 / 微机原理
    ("mcu", "notes_pdf", "mcu-master", "微处理器与系统设计完整笔记（LaTeX 总册）", r"电子信息_大三上_六门课\08_微处理器与系统设计\master.pdf", "讲义总册"),
    ("mcu", "cheatsheet", "mcu-final-review", "微处理器期末复习提纲", r"电子信息_大三上_六门课\08_微处理器与系统设计\期末复习.pdf", "期末复习"),
    ("mcu", "cheatsheet", "mcu-outline-solutions", "微机原理习题解答与复习提纲", r"电工报告\2006年-2019年微机原理期末试卷\习题解答&复习提纲.pdf", "提纲题解"),
    ("mcu", "cheatsheet", "mcu-quick-memorize", "微机原理考前速背清单", r"电工报告\2006年-2019年微机原理期末试卷\考前速背清单.pdf", "考前速背"),
    ("mcu", "past_exam", "mcu-exam-2006-2015", "2006–2015 年微机原理期末真题合集", r"电工报告\2006年-2019年微机原理期末试卷\2006-2015.pdf", "历年真题"),
    ("mcu", "past_exam", "mcu-exam-2021-2022a", "2021–2022 年微机原理与接口技术 A 卷", r"电工报告\2006年-2019年微机原理期末试卷\2021-2022微机原理与接口技术A.pdf", "历年真题"),
    ("mcu", "past_exam", "mcu-exam-2022-ans", "2022 年微机原理与接口技术参考答案", r"电工报告\2006年-2019年微机原理期末试卷\2022年微机原理与接口技术答案.pdf", "参考答案"),
    ("mcu", "past_exam", "mcu-exam-2024", "2024 年微机原理期末试卷", r"电工报告\2006年-2019年微机原理期末试卷\2024年微机原理期末试卷(2).pdf", "历年真题"),

    # mv - 机器视觉与应用
    ("mv", "notes_pdf", "mv-master", "机器视觉与应用学习笔记（LaTeX 总册）", r"电子信息_大三上_六门课\04_机器视觉与应用\master.pdf", "讲义总册"),

    # opt - 计算方法与优化
    ("opt", "notes_pdf", "opt-master", "计算方法与优化完整讲义（全 8 章 LaTeX 总册）", r"电子信息_大三上_六门课\05_计算方法与优化\master.pdf", "讲义总册"),
    ("opt", "cheatsheet", "opt-sprint", "计算方法与优化 · 闭卷考前速查与 12 大手算母题", r"电子信息_大三上_六门课\05_计算方法与优化\考前速查与手算母题.pdf", "闭卷冲刺"),

    # rf - 射频与高频电子线路
    ("rf", "notes_pdf", "rf-master", "射频与高频电子线路笔记骨架（LaTeX 总册）", r"电子信息_大三上_六门课\02_射频与高频电子线路\master.pdf", "笔记骨架"),

    # dlrl - 深度学习与强化学习
    ("dlrl", "notes_pdf", "dlrl-master", "深度学习与强化学习完整讲义（全 13 讲 PPT 对齐版）", r"电子信息_大三上_六门课\06_深度学习与强化学习\master.pdf", "讲义总册"),
    ("dlrl", "cheatsheet", "dlrl-openbook", "深度学习与强化学习 · 开卷速查手册（含 GRPO/DPO/PPO）", r"电子信息_大三上_六门课\06_深度学习与强化学习\开卷速查手册.pdf", "开卷速查"),

    # signals - 信号与系统
    ("signals", "past_exam", "signals-2019-2020-final", "19–20 学年电信信号与系统期末试卷", r"信号与系统复习\信号与系统\19-20电信信号与系统期末试卷.pdf", "期末真题"),
    ("signals", "past_exam", "signals-2020-mid", "2020 年电信信号与系统期中试卷", r"信号与系统复习\信号与系统\2020年电信信号与系统期中考试.pdf", "期中真题"),
    ("signals", "past_exam", "signals-2020-mid-ans", "2020 年电信信号与系统期中答案", r"信号与系统复习\信号与系统\2020年电信信号与系统期中考试答案.pdf", "参考答案"),
    ("signals", "past_exam", "signals-2021-2022a-ans", "21–22 学年信号与系统期末 A 卷答案", r"信号与系统复习\信号与系统\21-22电信信号与系统期末试卷A卷答案.pdf", "参考答案"),
    ("signals", "past_exam", "signals-2022-2023-final", "22–23 学年电信信号与系统期末试卷", r"信号与系统复习\信号与系统\22-23电信信号与系统期末试卷.pdf", "期末真题"),
    ("signals", "past_exam", "signals-2023-2024-mid-ans", "23–24 学年信号与系统期中试卷及答案", r"信号与系统复习\信号与系统\23-24电信信号与系统期中试卷及答案.pdf", "期中+答案"),
    ("signals", "past_exam", "signals-2023-final", "2023 年信号与系统期末试卷", r"信号与系统复习\信号与系统\2023年信号与系统期末试卷.pdf", "期末真题"),
    ("signals", "past_exam", "signals-2024-final", "2024 年信号与系统期末试卷", r"信号与系统复习\信号与系统\2024年信号与系统期末试卷2.pdf", "期末真题"),
    ("signals", "past_exam", "signals-2025-final", "2025 年信号与系统期末试卷", r"信号与系统复习\信号与系统\信号与系统25期末.pdf", "期末真题"),

    # eda - 数字电路与 EDA
    ("eda", "past_exam", "eda-2020", "2020 年 EDA 期末试卷", r"数电模电等\2020 EDA (1).pdf", "历年真题"),
    ("eda", "past_exam", "eda-2021", "2021 年 EDA 期末试卷", r"数电模电等\2021 EDA (1).pdf", "历年真题"),
    ("eda", "past_exam", "eda-2021-ans", "2021 年 EDA 期末参考答案", r"数电模电等\2021 EDA 答案 (1).pdf", "参考答案"),
    ("eda", "notes_pdf", "eda-fpga-guide", "基于 FPGA 的数字实验指导书（MINIFPGA 版）", r"数电模电等\基于FPGA的数字实验指导书（MINIFPGA版本）.pdf", "实验指导"),

    # calculus - 高等数学 B2
    ("calculus", "past_exam", "calc-b2-2020-2021", "2020–2021 高等数学 B2 试题及解答", r"数电模电等\2020-2021高等数学B2试题及解答.pdf", "真题+解答"),
    ("calculus", "past_exam", "calc-b2-2021-2022", "2021–2022 高等数学 B2 试题及解答", r"数电模电等\2021-2022高等数学B2试题及解答.pdf", "真题+解答"),
    ("calculus", "past_exam", "calc-b2-2022-2023", "2022–2023 高等数学 B2 试题及解答", r"数电模电等\2022-2023高等数学B2试题及解答.pdf", "真题+解答"),
    ("calculus", "past_exam", "calc-b2-2023-2024", "2023–2024 高等数学 B2 试题", r"数电模电等\2023-2024高等数学B2试题.pdf", "历年真题"),

    # physics - 大学物理 A 上
    ("physics", "past_exam", "phys-a1-18-19", "18–19 学年大物 A 上期末试卷", r"大物\18-19大物A上期末试卷.pdf", "期末真题"),
    ("physics", "past_exam", "phys-a1-18-19-ans", "18–19 学年大物 A 上期末答案", r"大物\18-19大物A上期末答案.pdf", "参考答案"),
    ("physics", "past_exam", "phys-a1-20-21", "20–21 学年大物 A 上期末试卷", r"大物\20-21大物A上期末.pdf", "期末真题"),
    ("physics", "past_exam", "phys-a1-20-21-ans", "20–21 学年大物 A 上期末答案", r"大物\20-21大物A上期末答案.pdf", "参考答案"),
    ("physics", "past_exam", "phys-a1-21-22-scan", "21–22 学年大物 A 上期末试卷（扫描版）", r"大物\21-22大物A上期末试卷-扫描版.pdf", "期末真题"),
    ("physics", "past_exam", "phys-a1-21-22-ans", "21–22 学年大物 A 上期末答案", r"大物\21-22大物A上期末试卷答案.pdf", "参考答案"),
    ("physics", "past_exam", "phys-a1-22-23", "22–23 学年大物 A 上期末试卷", r"大物\22-23大物A上期末试卷.pdf", "期末真题"),
    ("physics", "cheatsheet", "phys-a1-24-summary", "2024 年大物 A 上期末复习知识点归纳", r"大物\24年大物A上期末复习 知识点归纳总结.pdf", "考点归纳"),

    # prob - 概率论与数理统计
    ("prob", "past_exam", "prob-mock", "概率论与数理统计模拟题", r"概率论，数理统计，随机过程，运筹学相关\概率模拟题(1).pdf", "模拟卷"),
    ("prob", "cheatsheet", "prob-ch1-ex", "概率论习题 · 第 1 章", r"概率论，数理统计，随机过程，运筹学相关\第一章 习题（新）.pdf", "章节习题"),
    ("prob", "cheatsheet", "prob-ch2-ex", "概率论习题 · 第 2 章", r"概率论，数理统计，随机过程，运筹学相关\第二章 习题(修改）.pdf", "章节习题"),
    ("prob", "cheatsheet", "prob-ch3-ex", "概率论习题 · 第 3 章", r"概率论，数理统计，随机过程，运筹学相关\第三章 习题（修改）.pdf", "章节习题"),
    ("prob", "cheatsheet", "prob-ch456-ex", "概率论习题 · 第 4–6 章", r"概率论，数理统计，随机过程，运筹学相关\第四五六章习题（修改）.pdf", "章节习题"),
    ("prob", "cheatsheet", "prob-ch78-ex", "概率论习题 · 第 7–8 章", r"概率论，数理统计，随机过程，运筹学相关\七、八习题（修改）.pdf", "章节习题"),

    # mcm - 数学建模竞赛
    ("mcm", "notes_pdf", "mcm-template", "国赛论文 LaTeX 模板预览（template.pdf）", r"数学建模相关\国赛论文Latex模板\template.pdf", "LaTeX 模板"),
    ("mcm", "notes_pdf", "mcm-latex-temp", "数模论文排版示例（latex_temp.pdf）", r"数学建模相关\国赛论文Latex模板\latex_temp.pdf", "排版示例"),
    ("mcm", "cheatsheet", "mcm-2024a-formulas", "2024A 常用建模公式速查", r"数学建模相关\国赛论文Latex模板\2024A_formulas.pdf", "公式速查"),
]


def scan_pdf_pii(path: Path) -> str | None:
    """Return reason string if PII is detected, else None."""
    if any(tok in path.name for tok in PII_LITERALS_STR):
        return f"filename contains PII"

    raw = path.read_bytes()
    for pat in PII_BYTE_PATTERNS:
        if pat and pat in raw:
            return f"raw bytes matched PII pattern"
    if PII_HEX_STR.encode("ascii") in raw.lower():
        return "raw PDF hex matched PII"

    # Extract text via PyMuPDF / pypdf if available
    if _HAS_FITZ:
        try:
            doc = fitz.open(stream=raw, filetype="pdf")
            for page in doc:
                txt = page.get_text("text") or ""
                for tok in PII_LITERALS_STR:
                    if tok in txt:
                        doc.close()
                        return f"extracted PDF text matched '{tok}'"
            doc.close()
        except Exception:
            pass
    elif _HAS_PYPDF:
        try:
            import io
            reader = PdfReader(io.BytesIO(raw))
            for page in reader.pages:
                txt = page.extract_text() or ""
                for tok in PII_LITERALS_STR:
                    if tok in txt:
                        return f"extracted PDF text matched '{tok}'"
        except Exception:
            pass

    # Fallback: decompress FlateDecode streams and scan bytes
    for m in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", raw, re.DOTALL):
        chunk = m.group(1)
        try:
            dec = zlib.decompress(chunk)
        except Exception:
            continue
        for pat in PII_BYTE_PATTERNS:
            if pat and pat in dec:
                return "decompressed stream matched PII pattern"
        if PII_HEX_STR.encode("ascii") in dec.lower():
            return "decompressed stream hex matched PII"

    return None


def main():
    only_courses = None
    if "--only" in sys.argv:
        idx = sys.argv.index("--only")
        if idx + 1 < len(sys.argv):
            only_courses = {s.strip() for s in sys.argv[idx + 1].split(",") if s.strip()}
    version_tag = None
    if "--version" in sys.argv:
        idx = sys.argv.index("--version")
        if idx + 1 < len(sys.argv):
            version_tag = sys.argv[idx + 1].strip()

    print(f"PDF extractor: fitz={_HAS_FITZ}, pypdf={_HAS_PYPDF}, only={only_courses}, version={version_tag}")
    cfg = r2_upload.load_config()

    to_upload = []
    skipped = []
    missing = []

    for entry in WHITELIST:
        cid, cat, slug, title, rel, tag = entry
        if only_courses is not None and cid not in only_courses:
            continue
        p = COURSE_ROOT / rel
        if not p.exists():
            # Fallback: search under mcu folder if nested
            if cid == "mcu" and "2006年-2019年微机原理期末试卷" in rel:
                hits = list((COURSE_ROOT / r"电工报告\2006年-2019年微机原理期末试卷").rglob(p.name))
                if hits:
                    p = hits[0]
            if not p.exists():
                missing.append((cid, rel))
                print(f"[MISS] {cid}/{slug}: {rel}")
                continue
        reason = scan_pdf_pii(p)
        if reason:
            skipped.append((cid, slug, p.name, reason))
            print(f"[SKIP-PII] {cid}/{slug} ({p.name}): {reason}")
            continue
        to_upload.append((cid, cat, slug, title, p, tag))

    print(f"\nSCAN SUMMARY: pass={len(to_upload)}, skip_pii={len(skipped)}, missing={len(missing)}")

    def upload_one(item):
        cid, cat, slug, title, p, tag = item
        payload = p.read_bytes()
        obj_key = f"eis/{cid}/{slug}.pdf"
        r2_upload.r2_request(
            cfg,
            "PUT",
            obj_key,
            payload=payload,
            extra_headers={
                "Content-Type": "application/pdf",
                "Content-Disposition": "inline",
                "Cache-Control": "public, max-age=3600" if only_courses else "public, max-age=31536000, immutable",
            },
        )
        url = f"{cfg['public_base_url']}/{obj_key}"
        if version_tag:
            url = f"{url}?v={version_tag}"
        return {
            "courseId": cid,
            "category": cat,
            "slug": slug,
            "title": title,
            "tag": tag,
            "key": obj_key,
            "url": url,
            "sizeBytes": len(payload),
            "sizeText": f"{len(payload)/1048576:.2f} MB" if len(payload) >= 1048576 else f"{max(1, round(len(payload)/1024))} KB",
        }

    uploaded = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(upload_one, it) for it in to_upload]
        for fut in as_completed(futs):
            res = fut.result()
            uploaded.append(res)
            print(f"[OK] {res['key']} ({res['sizeText']})")

    # Keep WHITELIST order
    order = {(cid, slug): i for i, (cid, _, slug, _, _, _) in enumerate(WHITELIST)}
    uploaded.sort(key=lambda r: order[(r["courseId"], r["slug"])])

    out_path = REPO_ROOT / "eis" / "data" / "r2-assets.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if only_courses is not None and out_path.exists():
        existing = json.loads(out_path.read_text(encoding="utf-8"))
        kept = [r for r in existing.get("assets", []) if r["courseId"] not in only_courses]
        merged = kept + uploaded
        merged.sort(key=lambda r: order.get((r["courseId"], r["slug"]), 9999))
        final_assets = merged
        final_skipped = [
            s for s in existing.get("skippedPii", []) if s["courseId"] not in only_courses
        ] + [{"courseId": c, "slug": s, "file": fn, "reason": rs} for c, s, fn, rs in skipped]
        final_missing = [
            m for m in existing.get("missing", []) if m["courseId"] not in only_courses
        ] + [{"courseId": c, "rel": r} for c, r in missing]
    else:
        final_assets = uploaded
        final_skipped = [{"courseId": c, "slug": s, "file": fn, "reason": rs} for c, s, fn, rs in skipped]
        final_missing = [{"courseId": c, "rel": r} for c, r in missing]

    out_path.write_text(
        json.dumps(
            {
                "assets": final_assets,
                "skippedPii": final_skipped,
                "missing": final_missing,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    total_mb = sum(r["sizeBytes"] for r in uploaded) / 1048576
    print(f"\nUPLOADED {len(uploaded)} PDFs ({total_mb:.2f} MB), total manifest={len(final_assets)} -> {out_path}")

    # Verify 100% live HEAD responses
    def head_check(rec):
        req = urllib.request.Request(
            rec["url"],
            method="HEAD",
            headers={"User-Agent": "SoyorinEISVerify/1.0"},
        )
        with urllib.request.urlopen(req, timeout=15) as r:
            cl = r.headers.get("Content-Length", "")
            return rec["url"], r.status, r.headers.get("Content-Type", ""), cl, rec["sizeBytes"]

    ok_cnt = 0
    bad = []
    with ThreadPoolExecutor(max_workers=8) as ex:
        for fut in as_completed([ex.submit(head_check, rec) for rec in uploaded]):
            try:
                u, st, ct, cl, expected = fut.result()
                size_ok = (not cl) or (int(cl) == expected)
                if st == 200 and "application/pdf" in ct.lower() and size_ok:
                    ok_cnt += 1
                    print(f"[HEAD-OK] {u} ({st}, {ct}, bytes={cl or 'chunked'})")
                else:
                    bad.append((u, st, ct, cl, expected))
            except Exception as e:
                bad.append((str(e),))

    print(f"LIVE_CDN_HEAD_CHECK: {ok_cnt}/{len(uploaded)} HTTP 200 application/pdf")
    if bad:
        print("BAD_URLS:", bad[:10])
        raise SystemExit(1)


if __name__ == "__main__":
    main()
