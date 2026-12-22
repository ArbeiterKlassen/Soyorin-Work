#!/usr/bin/env python3
"""
Soyorin.Work Cloudflare R2 Image Uploader (Zero external S3 SDK required)
Reads credentials strictly from %USERPROFILE%/.config/soyorin-r2/config.json
(outside the git repository).

Usage:
  python scripts/r2_upload.py list [prefix]
  python scripts/r2_upload.py upload <file_or_dir...> [--article 000028] [--prefix path] [--name custom] [--max-size 1800] [--quality 86] [--raw] [--no-clip]
  python scripts/r2_upload.py delete <object_key>
"""

import argparse
import datetime
import hashlib
import hmac
import io
import json
import mimetypes
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image, ImageOps

DEFAULT_CONFIG_PATH = Path.home() / ".config" / "soyorin-r2" / "config.json"
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff", ".tif", ".avif", ".gif", ".svg"}
CONVERTIBLE_EXTS = {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".tif", ".webp"}


def load_config(path: Path = DEFAULT_CONFIG_PATH) -> dict:
    if not path.exists():
        raise SystemExit(
            f"[ERROR] R2 配置文件不存在: {path}\n"
            f"请在该路径创建 JSON，包含 account_id, bucket, access_key_id, secret_access_key, public_base_url。"
        )
    cfg = json.loads(path.read_text(encoding="utf-8"))
    for k in ("account_id", "bucket", "access_key_id", "secret_access_key", "public_base_url"):
        if not cfg.get(k):
            raise SystemExit(f"[ERROR] R2 配置缺少字段: {k}")
    cfg["endpoint"] = f"https://{cfg['account_id']}.r2.cloudflarestorage.com"
    cfg["host"] = f"{cfg['account_id']}.r2.cloudflarestorage.com"
    cfg["public_base_url"] = cfg["public_base_url"].rstrip("/")
    return cfg


def _sign(key: bytes, msg: str) -> bytes:
    return hmac.new(key, msg.encode("utf-8"), hashlib.sha256).digest()


def _sigv4_headers(
    cfg: dict,
    method: str,
    canonical_uri: str,
    query_params: dict | None = None,
    payload: bytes = b"",
    extra_headers: dict | None = None,
) -> tuple[str, dict]:
    now = datetime.datetime.now(datetime.timezone.utc)
    amz_date = now.strftime("%Y%m%dT%H%M%SZ")
    date_stamp = now.strftime("%Y%m%d")
    region = "auto"
    service = "s3"

    payload_hash = hashlib.sha256(payload).hexdigest()

    qp = query_params or {}
    canonical_qs = "&".join(
        f"{urllib.parse.quote(str(k), safe='-_.~')}={urllib.parse.quote(str(v), safe='-_.~')}"
        for k, v in sorted(qp.items())
    )

    headers = {
        "host": cfg["host"],
        "x-amz-content-sha256": payload_hash,
        "x-amz-date": amz_date,
    }
    if extra_headers:
        for k, v in extra_headers.items():
            headers[k.lower()] = v

    sorted_keys = sorted(headers.keys())
    canonical_headers = "".join(f"{k}:{headers[k].strip()}\n" for k in sorted_keys)
    signed_headers = ";".join(sorted_keys)

    canonical_request = "\n".join(
        [
            method,
            canonical_uri,
            canonical_qs,
            canonical_headers,
            signed_headers,
            payload_hash,
        ]
    )

    algorithm = "AWS4-HMAC-SHA256"
    credential_scope = f"{date_stamp}/{region}/{service}/aws4_request"
    string_to_sign = "\n".join(
        [
            algorithm,
            amz_date,
            credential_scope,
            hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
        ]
    )

    k_date = _sign(("AWS4" + cfg["secret_access_key"]).encode("utf-8"), date_stamp)
    k_region = _sign(k_date, region)
    k_service = _sign(k_region, service)
    k_signing = _sign(k_service, "aws4_request")
    signature = hmac.new(k_signing, string_to_sign.encode("utf-8"), hashlib.sha256).hexdigest()

    headers["authorization"] = (
        f"{algorithm} Credential={cfg['access_key_id']}/{credential_scope}, "
        f"SignedHeaders={signed_headers}, Signature={signature}"
    )

    url = f"{cfg['endpoint']}{canonical_uri}"
    if canonical_qs:
        url += f"?{canonical_qs}"
    return url, headers


def r2_request(
    cfg: dict,
    method: str,
    object_key: str = "",
    query_params: dict | None = None,
    payload: bytes = b"",
    extra_headers: dict | None = None,
) -> bytes:
    bucket = urllib.parse.quote(cfg["bucket"], safe="-_.~")
    if object_key:
        quoted_key = "/".join(urllib.parse.quote(seg, safe="-_.~") for seg in object_key.lstrip("/").split("/"))
        canonical_uri = f"/{bucket}/{quoted_key}"
    else:
        canonical_uri = f"/{bucket}"

    url, headers = _sigv4_headers(cfg, method, canonical_uri, query_params, payload, extra_headers)
    req = urllib.request.Request(url, data=payload if method in ("PUT", "POST") else None, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return resp.read()
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")[:500]
        raise SystemExit(f"[ERROR] R2 {method} {object_key or '/'} 失败: HTTP {e.code}\n{err_body}")


def slugify_stem(stem: str) -> str:
    # Keep Chinese chars, ASCII alnum, dash, underscore; replace spaces/punctuation with dash
    s = re.sub(r"[^\w\u4e00-\u9fff\-]+", "-", stem.strip())
    s = re.sub(r"-{2,}", "-", s).strip("-")
    return s or "image"


def process_image(path: Path, raw: bool, max_size: int, quality: int) -> tuple[bytes, str, str, tuple[int, int] | None]:
    orig_bytes = path.read_bytes()
    ext = path.suffix.lower()

    if raw or ext not in CONVERTIBLE_EXTS:
        ctype = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        return orig_bytes, ext, ctype, None

    with Image.open(io.BytesIO(orig_bytes)) as im:
        # Auto-orient portrait photos via EXIF before stripping all EXIF metadata
        im = ImageOps.exif_transpose(im)
        has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        im = im.convert("RGBA" if has_alpha else "RGB")

        w, h = im.size
        if max_size > 0 and max(w, h) > max_size:
            ratio = max_size / float(max(w, h))
            im = im.resize((max(1, round(w * ratio)), max(1, round(h * ratio))), Image.Resampling.LANCZOS)

        buf = io.BytesIO()
        # Saving without exif= parameter strips all GPS/camera EXIF metadata cleanly
        im.save(buf, format="WEBP", quality=quality, method=4)
        out_bytes = buf.getvalue()
        return out_bytes, ".webp", "image/webp", im.size


def copy_to_clipboard(text: str) -> bool:
    if os.name != "nt":
        return False
    try:
        subprocess.run(["clip.exe"], input=text.encode("utf-16-le"), check=True)
        return True
    except Exception:
        return False


def cmd_list(cfg: dict, prefix: str, max_keys: int):
    params = {"list-type": "2", "max-keys": str(max_keys)}
    if prefix:
        params["prefix"] = prefix.lstrip("/")
    xml_bytes = r2_request(cfg, "GET", "", query_params=params)
    root = ET.fromstring(xml_bytes)
    ns = {"s3": "http://s3.amazonaws.com/doc/2006-03-01/"}
    contents = root.findall("s3:Contents", ns)
    if not contents:
        print(f"(无对象匹配前缀 '{prefix}')")
        return
    total_size = 0
    for item in contents:
        key = item.findtext("s3:Key", "", ns)
        size = int(item.findtext("s3:Size", "0", ns))
        lm = item.findtext("s3:LastModified", "", ns)[:19].replace("T", " ")
        total_size += size
        print(f"{size/1024:8.1f} KB  {lm}  {key}  ->  {cfg['public_base_url']}/{key}")
    print(f"--- 共 {len(contents)} 个对象，合计 {total_size/(1024*1024):.2f} MB ---")


def cmd_upload(cfg: dict, args):
    files: list[Path] = []
    for raw_p in args.paths:
        p = Path(raw_p)
        if p.is_dir():
            for child in sorted(p.iterdir()):
                if child.is_file() and child.suffix.lower() in IMAGE_EXTS:
                    files.append(child)
        elif p.is_file():
            files.append(p)
        else:
            print(f"[WARN] 跳过不存在的路径: {p}", file=sys.stderr)

    if not files:
        raise SystemExit("[ERROR] 未找到可上传的图片文件。")

    if args.name and len(files) > 1:
        raise SystemExit("[ERROR] --name 仅在上传单张图片时可用。")

    if args.prefix:
        prefix = args.prefix.strip("/")
    elif args.article:
        art_id = args.article.strip()
        if art_id.isdigit():
            art_id = f"{int(art_id):06d}"
        prefix = f"article-img/{art_id}"
    else:
        today = datetime.date.today()
        prefix = f"article-img/{today.year}/{today.month:02d}"

    md_lines = []
    html_lines = []

    for f in files:
        orig_sz = f.stat().st_size
        payload, out_ext, ctype, dims = process_image(f, args.raw, args.max_size, args.quality)
        stem = slugify_stem(args.name if args.name else f.stem)
        obj_key = f"{prefix}/{stem}{out_ext}"

        r2_request(
            cfg,
            "PUT",
            obj_key,
            payload=payload,
            extra_headers={
                "Content-Type": ctype,
                "Cache-Control": "public, max-age=31536000, immutable",
            },
        )

        url = f"{cfg['public_base_url']}/{urllib.parse.quote(obj_key, safe='/-_.~')}"
        saved_pct = (1.0 - len(payload) / max(1, orig_sz)) * 100.0
        dim_str = f" {dims[0]}x{dims[1]}" if dims else ""
        print(f"[OK] {f.name} -> {obj_key} ({orig_sz/1024:.1f} KB -> {len(payload)/1024:.1f} KB, {saved_pct:+.1f}%{dim_str})")
        print(f"     URL: {url}")

        alt = args.caption or f.stem
        md_lines.append(f"![{alt}]({url})")
        if args.caption:
            html_lines.append(
                f'<figure class="mmp-fig"><img src="{url}" alt="{alt}" loading="lazy" decoding="async"><figcaption>{args.caption}</figcaption></figure>'
            )
        else:
            html_lines.append(
                f'<p style="text-align:center;"><img src="{url}" alt="{alt}" loading="lazy" decoding="async"></p>'
            )

    print("\n--- Markdown ---")
    md_out = "\n".join(md_lines)
    print(md_out)
    print("\n--- Blog HTML ---")
    html_out = "\n".join(html_lines)
    print(html_out)

    if not args.no_clip:
        clip_text = html_out if args.copy_html else md_out
        if copy_to_clipboard(clip_text):
            print(f"\n[已复制 {'HTML' if args.copy_html else 'Markdown'} 链接到剪贴板]")


def cmd_delete(cfg: dict, key: str):
    obj_key = key.lstrip("/")
    r2_request(cfg, "DELETE", obj_key)
    print(f"[OK] 已从 R2 删除: {obj_key}")


def main():
    parser = argparse.ArgumentParser(description="Soyorin.Work Cloudflare R2 图床上传与管理工具")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_list = sub.add_parser("list", help="列出 R2 桶内对象")
    p_list.add_argument("prefix", nargs="?", default="", help="可选前缀，例如 article-img/")
    p_list.add_argument("--max", type=int, default=50, help="最多返回条数（默认 50）")

    p_up = sub.add_parser("upload", help="压缩去 EXIF 并上传图片到 R2")
    p_up.add_argument("paths", nargs="+", help="图片文件或文件夹路径")
    p_up.add_argument("--article", help="文章编号（如 28 或 000028），上传到 article-img/000028/")
    p_up.add_argument("--prefix", help="自定义前缀路径（覆盖 --article）")
    p_up.add_argument("--name", help="单图上传时的自定义文件名（不含扩展名）")
    p_up.add_argument("--caption", default="", help="图片说明文字（用于 alt 与 figcaption）")
    p_up.add_argument("--max-size", type=int, default=1800, help="长边最大像素，0 表示不缩放（默认 1800）")
    p_up.add_argument("--quality", type=int, default=86, help="WebP 压缩质量 1-100（默认 86）")
    p_up.add_argument("--raw", action="store_true", help="原图直传，不转 WebP 也不缩放")
    p_up.add_argument("--copy-html", action="store_true", help="复制 HTML 片段而非 Markdown 到剪贴板")
    p_up.add_argument("--no-clip", action="store_true", help="不写入剪贴板")

    p_del = sub.add_parser("delete", help="删除 R2 桶中的指定对象")
    p_del.add_argument("key", help="对象路径，例如 article-img/000028/test.webp")

    args = parser.parse_args()
    cfg = load_config()

    if args.cmd == "list":
        cmd_list(cfg, args.prefix, args.max)
    elif args.cmd == "upload":
        cmd_upload(cfg, args)
    elif args.cmd == "delete":
        cmd_delete(cfg, args.key)


if __name__ == "__main__":
    main()
