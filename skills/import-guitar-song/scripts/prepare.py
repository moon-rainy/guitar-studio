"""Stage one recording and optional LRC locally. Does not alter shared song files."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


def lyrics(path):
    raw = path.read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("gb18030")
    offset = re.search(r"\[offset:([+-]?\d+)\]", text, re.I)
    shift = int(offset[1]) / 1000 if offset else 0
    tag = re.compile(r"\[(\d+):([0-5]\d)(?:[.:](\d{1,3}))?\]")
    lines = []
    for line in text.splitlines():
        content = tag.sub("", line).strip()
        if content:
            for minute, second, fraction in tag.findall(line):
                t = int(minute)*60 + int(second) + float("0." + (fraction or "0"))
                lines.append([round(max(0, t-shift), 3), content])
    if not lines:
        raise ValueError("No timed LRC lines found. Check encoding and timestamps.")
    return sorted(lines, key=lambda line: line[0])


def fingerprint(path):
    sha = hashlib.sha256()
    with path.open("rb") as src:
        for block in iter(lambda: src.read(1024*1024), b""):
            sha.update(block)
    return sha.hexdigest()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("audio", type=Path)
    p.add_argument("--root", type=Path, default=Path.cwd())
    p.add_argument("--lrc", type=Path)
    p.add_argument("--slot", type=int)
    p.add_argument("--apply", action="store_true", help="Actually stage files after preflight")
    args = p.parse_args()
    root = args.root.resolve()
    folder = root / "local-audio"
    if not (root/"analysis/load-studio.cjs").is_file() or not (root/"solo.html").is_file():
        p.error("--root must point at guitar-studio")
    if folder.resolve().parent != root:
        p.error("local-audio must be inside the project")
    src = args.audio.resolve(strict=True)
    if not src.is_file():
        p.error("Expected an audio file")
    lines = lyrics(args.lrc) if args.lrc else []
    probe = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=codec_name:format=duration,format_name", "-of", "json", str(src)])
    meta = json.loads(probe)
    if not meta.get("streams") or not float(meta["format"]["duration"]) > 0:
        p.error("No usable audio")
    reserved = set()
    for directory in [root/"data", folder]:
        if directory.exists():
            for item in directory.iterdir():
                match = re.match(r"(?:score-)?pop(\d+)(?:[.-]|$)", item.name, re.I)
                if match:
                    reserved.add(int(match[1]))
    # Include metadata-only entries and detect slots already occupied by local lyrics.
    text = (root/"data/pop-songs.js").read_text(encoding="utf-8")
    reserved.update(map(int, re.findall(r"\[\s*'[^']+'\s*,\s*'[^']+'\s*,\s*'[^']+'\s*,\s*(\d+)\s*,", text)))
    local = folder/"pop-lyrics.js"
    if local.exists():
        data = local.read_text(encoding="utf-8-sig").strip()
        match = re.fullmatch(r"window\.popLyrics\s*=\s*(.+?)\s*;?", data, re.S)
        if not match:
            p.error("Inspect nonstandard local lyrics before choosing a slot")
        catalog = json.loads(match[1])
        reserved.update(range(len(catalog)) if isinstance(catalog, list) else map(int, catalog))
    slot = args.slot if args.slot is not None else max(reserved, default=-1)+1
    if slot < 0 or slot in reserved:
        p.error(f"Slot pop{slot} already used or invalid. No files written.")
    key = f"pop{slot}"
    digest = fingerprint(src)
    for entry in folder.glob("pop*.import.json"):
        if json.loads(entry.read_text(encoding="utf-8")).get("source_sha256") == digest:
            p.error(f"Already staged as {entry.name}; resume there.")
    for entry in folder.glob("*.mp3"):
        if entry.stat().st_size == src.stat().st_size and fingerprint(entry) == digest:
            p.error(f"Recording already present as {entry.name}. Reuse it.")
    target = folder/(key+".mp3")
    if (root/".git").exists():
        check = subprocess.run(["git","check-ignore","-q","--","local-audio/"+target.name],cwd=root)
        if check.returncode:
            p.error("Check local-audio Git exclusion first")
    duration = float(meta["format"]["duration"])
    summary = dict(key=key, seconds=duration, lyric_lines=len(lines),
                   lyrics_outside=sum(t>duration for t,_ in lines), applied=args.apply)
    if args.apply:
        folder.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=folder) as tmp:
            audio = Path(tmp)/target.name
            if meta["format"]["format_name"] == "mp3":
                shutil.copyfile(src,audio)
            else:
                subprocess.run(["ffmpeg","-nostdin","-v","error","-i",str(src),"-map","0:a:0",
                                "-vn","-codec:a","libmp3lame","-q:a","2",str(audio)],check=True)
            with audio.open("rb") as inp, target.open("xb") as out:
                shutil.copyfileobj(inp,out)
            with (folder/(key+".import.json")).open("x",encoding="utf-8") as out:
                json.dump(dict(summary, source_sha256=digest, lyrics=lines),out,ensure_ascii=False)
    print(json.dumps(summary))


if __name__ == "__main__":
    main()
