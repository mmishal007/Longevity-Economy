"""Prepare the supplied PNGs, small previews and clean downloadable ZIPs.

Usage: python3 scripts/prepare-playbook-assets.py /path/to/source.zip
Requires Pillow only for preparation; the website serves the resulting static files.
"""
import io
import json
import re
import sys
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, ZIP_DEFLATED

from PIL import Image, ImageDraw, ImageFont

GROUPS = [
    ("covers", "Post 1 - Cover", "Playbook covers", "Introduce the playbook with a centred or side-text cover."),
    ("questions", "Post 2 - Questions", "Conversation starters", "Start a conversation about living longer."),
    ("futures", "Post 3 - Futures Triangle", "Futures triangle", "Explore the weight of the past, push of the present and pull of the future."),
    ("building", "Post 4 - Building Model", "Project-building model", "Share the five-stage model and the Life in 2050 game."),
    ("stats", "Post 5 - Stats", "Longevity in numbers", "Bring longevity conversations to life with ready-made data graphics."),
    ("scenarios", "Post 6 - Artefact #1", "What-if scenarios", "Invite people to imagine different futures for longer lives."),
    ("quotes", "Post 7 - Quotes", "Shareable quotes", "Share the playbook’s messages about opportunity and better systems."),
    ("lifeline", "Post 8 - Lifeline", "Lifeline graphics", "Choose from two sets of five graphics, or download the full collection."),
    ("email", "Email header", "Email headers", "Add a playbook header to your email or newsletter."),
]


def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def natural_key(value):
    return [int(p) if p.isdigit() else p.lower() for p in re.split(r"(\d+)", value)]


def title_for(group, stem):
    stem = re.sub(r"\s+", " ", stem).strip()
    labels = {
        "Cover - Centred": "Centred cover",
        "Cover - Side text": "Side-text cover",
        "1 - Cover": "Conversation prompts",
        "1.2 - Cross it out": "Cross-it-out prompts",
        "Option 1 - Cover": "Futures triangle — cover 1",
        "Option 2 -Cover": "Futures triangle — cover 2",
        "Option 1 - 2 Weight of the past": "Weight of the past",
        "Option 1 - 3 Push of the present": "Push of the present",
        "Option 1 - 4 Pull of the future": "Pull of the future",
        "Option 1 - 5": "Futures triangle — closing slide",
        "01 Cover": "Five-stage model — cover",
        "07 Game": "Life in 2050 — game",
        "1.a - dots": "Population graphic — option 1",
        "1.b - dots": "Population graphic — option 2",
        "2 - data": "Longevity data — graphic 1",
        "3 - data": "Longevity data — graphic 2",
        "1.a What if": "What if? — option 1",
        "1.b What if": "What if? — option 2",
        "1 - shared opportunity": "Shared opportunity",
        "2 - better systems": "Better systems",
        "Option 1": "Email header — option 1",
        "Option 2": "Email header — option 2",
    }
    if stem in labels:
        return labels[stem]
    stage = re.fullmatch(r"\d+ Stage (\d+)", stem)
    if stage:
        return f"Stage {stage[1]}"
    if group == "lifeline":
        match = re.fullmatch(r"([12])\.([a-e])", stem)
        if match:
            return f"Set {match[1]} — graphic {ord(match[2]) - ord('a') + 1}"
    return stem


def prepare(source):
    root = Path(__file__).resolve().parents[1]
    output = root / "public/playbook-assets"
    output.mkdir(parents=True, exist_ok=True)
    full_zip = output / "longevity-playbook-design-assets.zip"
    groups = []
    representatives = []
    with ZipFile(source) as source_zip, ZipFile(full_zip, "w", ZIP_DEFLATED) as all_zip:
        candidates = [
            item for item in source_zip.infolist()
            if item.filename.lower().endswith(".png")
            and not item.filename.startswith("__MACOSX/")
        ]
        if sum(item.file_size for item in candidates) > 100_000_000:
            raise ValueError("Asset pack exceeds the preparation size limit")
        for group_id, folder, title, description in GROUPS:
            members = sorted(
                [item for item in candidates if PurePosixPath(item.filename).parts[0].strip() == folder],
                key=lambda item: natural_key(PurePosixPath(item.filename).name),
            )
            if group_id == "futures":
                slide_order = [
                    "Option 1 - Cover", "Option 1 - 2 Weight of the past",
                    "Option 1 - 3 Push of the present", "Option 1 - 4 Pull of the future",
                    "Option 1 - 5", "Option 2 -Cover",
                ]
                members.sort(key=lambda item: slide_order.index(PurePosixPath(item.filename).stem.strip()))
            if not members:
                raise ValueError(f"Missing assets for {folder}")
            assets = []
            bundle_path = output / f"{group_id}.zip"
            with ZipFile(bundle_path, "w", ZIP_DEFLATED) as group_zip:
                for position, member in enumerate(members, start=1):
                    parts = PurePosixPath(member.filename).parts
                    if len(parts) != 2 or any(part in (".", "..") for part in parts):
                        raise ValueError("Unexpected archive path")
                    raw = source_zip.read(member)
                    stem = PurePosixPath(member.filename).stem
                    asset_id = f"{group_id}-{slug(stem)}"
                    file_path = output / f"files/{group_id}/{slug(stem)}.png"
                    preview_path = output / f"previews/{asset_id}.webp"
                    file_path.parent.mkdir(parents=True, exist_ok=True)
                    preview_path.parent.mkdir(parents=True, exist_ok=True)
                    with Image.open(io.BytesIO(raw)) as image:
                        if image.format != "PNG":
                            raise ValueError("Unexpected image format")
                        width, height = image.size
                        preview = image.convert("RGB")
                        preview.thumbnail((640, 640), Image.Resampling.LANCZOS)
                        preview.save(preview_path, "WEBP", quality=85)
                    file_path.write_bytes(raw)
                    friendly_title = title_for(group_id, stem)
                    clean_name = f"{position:02d}-{slug(friendly_title)}.png"
                    group_zip.writestr(clean_name, raw)
                    all_zip.writestr(f"{title}/{clean_name}", raw)
                    assets.append({
                        "id": asset_id, "title": friendly_title,
                        "file": f"playbook-assets/files/{group_id}/{slug(stem)}.png",
                        "preview": f"playbook-assets/previews/{asset_id}.webp",
                        "filename": clean_name, "bytes": len(raw), "width": width, "height": height,
                    })
            groups.append({
                "id": group_id, "title": title, "description": description,
                "bundle": f"playbook-assets/{group_id}.zip", "bundleBytes": bundle_path.stat().st_size,
                "assets": assets,
            })
            representatives.append((title, output / assets[0]["preview"].removeprefix("playbook-assets/")))
        if sum(len(group["assets"]) for group in groups) != len(candidates):
            raise ValueError("Some source PNGs were not included")
    manifest = {
        "bundle": "playbook-assets/longevity-playbook-design-assets.zip",
        "bundleBytes": full_zip.stat().st_size, "groups": groups,
    }
    manifest_path = root / "src/lib/playbook-assets/manifest.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    sheet = Image.new("RGB", (990, 990), "white")
    draw = ImageDraw.Draw(sheet)
    for index, (title, path) in enumerate(representatives):
        image = Image.open(path)
        image.thumbnail((310, 280))
        x, y = (index % 3) * 330, (index // 3) * 330
        sheet.paste(image, (x + (330 - image.width) // 2, y))
        draw.text((x + 10, y + 285), title, fill="black", font=ImageFont.load_default(size=17))
    sheet.save("/tmp/playbook-assets-contact.jpg")
    print(json.dumps({"groups": len(groups), "assets": len(candidates), "bundleBytes": manifest["bundleBytes"]}))


if __name__ == "__main__":
    prepare(sys.argv[1])
