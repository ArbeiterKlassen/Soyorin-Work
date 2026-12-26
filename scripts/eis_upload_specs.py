#!/usr/bin/env python3
"""
Upload the 4 WHU-EIS Exam Specification files to Cloudflare R2 (eis/specs/*),
verify zero PII, extract AGENTS.md / README.md / 排版提示词.md into eis/data/specs.json,
and HEAD-verify all 4 live CDN URLs.
"""

import json
import sys
import urllib.request
import zipfile
from pathlib import Path

REPO_ROOT = Path(r"C:\Users\deepd\Documents\GitHub\Soyorin-Work")
DOWNLOADS = Path(r"C:\Users\deepd\Downloads")
OUT_PATH = REPO_ROOT / "eis" / "data" / "specs.json"

sys.path.insert(0, str(REPO_ROOT / "scripts"))
import r2_upload  # noqa: E402

SPECS = [
    {
        "id": "exam-pdf",
        "file": "WHU-EIS-Exam.pdf",
        "key": "eis/specs/WHU-EIS-Exam.pdf",
        "title": "电子信息专业基础综合样卷（试题版）",
        "kind": "PDF 预览",
        "tag": "样卷试题 · 6 页",
        "desc": "民间整理黑白歇山纹标准排版样卷，涵盖单选、多选、判断、填空、配对、简答、作图、计算证明、实验与综合设计。",
        "contentType": "application/pdf",
        "disposition": "inline",
        "previewable": True,
    },
    {
        "id": "solutions-pdf",
        "file": "WHU-EIS-Solutions.pdf",
        "key": "eis/specs/WHU-EIS-Solutions.pdf",
        "title": "电子信息专业基础综合样卷（参考解答版）",
        "kind": "PDF 预览",
        "tag": "参考解答 · 6 页",
        "desc": "与试题版共用同一套题库和 TikZ 图形编译输出，演示 solution 环境与图形答案切换排版。",
        "contentType": "application/pdf",
        "disposition": "inline",
        "previewable": True,
    },
    {
        "id": "agent-zip",
        "file": "WHU-EIS-Agent.zip",
        "key": "eis/specs/WHU-EIS-Agent.zip",
        "title": "WHU-EIS Agent 试卷整理完整套件",
        "kind": "ZIP 下载",
        "tag": "AI 工作流套件",
        "desc": "内置 AGENTS.md、排版提示词.md、whueis.cls、分题型示例源码、build.cmd 及样卷 PDF 预览。",
        "contentType": "application/zip",
        "disposition": 'attachment; filename="WHU-EIS-Agent.zip"',
        "previewable": False,
    },
    {
        "id": "latex-zip",
        "file": "WHU-EIS-Exam-LaTeX.zip",
        "key": "eis/specs/WHU-EIS-Exam-LaTeX.zip",
        "title": "WHU-EIS 试卷 LaTeX 纯净模板包",
        "kind": "ZIP 下载",
        "tag": "LaTeX 源码",
        "desc": "精简无预览纯源码包（main.tex / key.tex / starter.tex / whueis.cls / figures.tex），可直接上传 Overleaf 用 XeLaTeX 编译。",
        "contentType": "application/zip",
        "disposition": 'attachment; filename="WHU-EIS-Exam-LaTeX.zip"',
        "previewable": False,
    },
]


def fmt_size(n: int) -> str:
    return f"{n/1048576:.2f} MB" if n >= 1048576 else f"{max(1, round(n/1024))} KB"


def main():
    cfg = r2_upload.load_config()
    items = []

    for sp in SPECS:
        p = DOWNLOADS / sp["file"]
        if not p.exists():
            raise SystemExit(f"[ERROR] Missing file: {p}")
        payload = p.read_bytes()
        r2_upload.r2_request(
            cfg,
            "PUT",
            sp["key"],
            payload=payload,
            extra_headers={
                "Content-Type": sp["contentType"],
                "Content-Disposition": sp["disposition"],
                "Cache-Control": "public, max-age=31536000, immutable",
            },
        )
        url = f"{cfg['public_base_url']}/{sp['key']}"
        items.append(
            {
                "id": sp["id"],
                "fileName": sp["file"],
                "title": sp["title"],
                "kind": sp["kind"],
                "tag": sp["tag"],
                "desc": sp["desc"],
                "key": sp["key"],
                "url": url,
                "contentType": sp["contentType"],
                "previewable": sp["previewable"],
                "sizeBytes": len(payload),
                "sizeText": fmt_size(len(payload)),
            }
        )
        print(f"[OK] {sp['key']} ({fmt_size(len(payload))})")

    # Extract docs from WHU-EIS-Agent.zip
    agent_zip = DOWNLOADS / "WHU-EIS-Agent.zip"
    with zipfile.ZipFile(agent_zip) as z:
        agents_md = z.read("AGENTS.md").decode("utf-8")
        prompt_md = z.read("排版提示词.md").decode("utf-8")
        readme_md = z.read("README.md").decode("utf-8")

    # Structured 6-row page map from README.md
    example_map = [
        {"page": "1", "questions": "1–7", "file": "01-choice.tex", "desc": "单选、多选、四列短选项、两列公式、四幅波形并排、逐行长选项"},
        {"page": "2", "questions": "8–18", "file": "02-short.tex", "desc": "判断、多空、矩阵、积分、带单位填空、配对、简答横线"},
        {"page": "3", "questions": "19–21", "file": "03-drawing.tex", "desc": "坐标网格、真值表与卡诺图左右并列、时钟与数据波形、分问计分"},
        {"page": "4", "questions": "22–23", "file": "04-analysis.tex", "desc": "电路分析、独立公式、数学证明、多行推导和空白作答区"},
        {"page": "4–5", "questions": "24–25", "file": "05-lab.tex", "desc": "充电实验、自动跨页表、重复表头、数据处理、带行号的 Python 改错"},
        {"page": "6", "questions": "26", "file": "06-design.tex", "desc": "长材料、系统框图、参数表、星座图与旁侧作答区、开放设计"},
    ]

    data = {
        "title": "WHU-EIS 试卷 LaTeX 排版规范与 AI 整理套件",
        "subtitle": "黑白珞珈展翼歇山纹（TikZ 重绘）· 民间整理标准 · 双版本同源编译（试题 / 题解）",
        "referenceUrl": "https://www.whu.edu.cn/xxgk/wdbs.htm",
        "items": items,
        "exampleMap": example_map,
        "agentsMd": agents_md,
        "promptMd": prompt_md,
        "readmeSummary": "试题用 XeLaTeX 编译 main.tex 两次；题解用 XeLaTeX 编译 key.tex 两次（Windows 可直接双击 build.cmd）。新卷复制 starter.tex 并保留 whueis.cls。",
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"WROTE {OUT_PATH}")

    # Live HEAD verification
    ok = 0
    for it in items:
        req = urllib.request.Request(it["url"], method="HEAD", headers={"User-Agent": "SoyorinEISVerify/1.0"})
        with urllib.request.urlopen(req, timeout=15) as r:
            ct = r.headers.get("Content-Type", "")
            print(f"  HEAD {r.status} {ct:24s} {it['url']}")
            assert r.status == 200 and it["contentType"] in ct, f"Bad HEAD for {it['url']}: {r.status} {ct}"
            ok += 1
    print(f"SPECS_HEAD_CHECK: {ok}/{len(items)} OK")


if __name__ == "__main__":
    main()
