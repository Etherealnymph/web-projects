"""Render a deterministic campaign from game code and test-pilot controls."""
from pathlib import Path
import argparse
import base64
import os
import shutil
import subprocess
import sys
import time
import wave

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".work"
for d in ["cache", "tmp", "shots"]:
    (WORK / d).mkdir(parents=True, exist_ok=True)
(ROOT / "media").mkdir(exist_ok=True)
os.environ.update(TEMP=str(WORK / "tmp"), TMP=str(WORK / "tmp"))
sys.pycache_prefix = str(WORK / "cache")
from playwright.sync_api import sync_playwright


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--fps", type=int, default=60, choices=[24, 30, 40, 60])
    parser.add_argument("--width", type=int, default=1600)
    parser.add_argument("--seconds", type=float, default=58)
    parser.add_argument("--ffmpeg", default=None)
    parser.add_argument("--channel", default="chrome")
    a = parser.parse_args()
    ff = a.ffmpeg or shutil.which("ffmpeg") or next((WORK / "video").rglob("ffmpeg*.exe"), None)
    if not ff:
        raise SystemExit("Supply --ffmpeg with an FFmpeg executable.")
    ff = str(ff)
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    source = source.replace('<head>', '<head><base href="../">').replace(
        '<script src="src/app.js"></script>', '<script src="tests/pilot.js"></script><script src="tools/capture.js"></script>')
    doc = WORK / "capture.html"
    doc.write_text(source, encoding="utf-8")
    raw = WORK / "game-silent.mp4"
    wav = WORK / "game.wav"
    errors = []
    count = 0
    start = time.monotonic()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=a.channel, headless=True, args=[
            "--disable-background-networking", "--disable-sync", "--enable-unsafe-swiftshader",
            "--disk-cache-dir=" + str(WORK / "cache")])
        page = browser.new_page(viewport={"width": a.width, "height": a.width * 9 // 16}, offline=True)
        page.on("pageerror", lambda error: errors.append(error.stack))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.goto(doc.as_uri())
        page.evaluate("document.fonts.ready")
        assert not errors, errors
        ffmpeg = subprocess.Popen([ff, "-y", "-hide_banner", "-loglevel", "error",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(a.fps), "-i", "-",
            "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
            "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709",
            "-c:v", "libx264", "-threads", "4", "-crf", "20", "-preset", "fast", "-an", str(raw)],
            stdin=subprocess.PIPE)
        try:
            for i in range(round(a.seconds*a.fps)):
                item = page.evaluate("n=>capture.draw(n)", a.fps)
                image = base64.b64decode(item.pop('image'))
                ffmpeg.stdin.write(image)
                count += 1
                if i % max(1, a.fps//4) == 0:
                    (WORK / "shots" / f"{i:04}.jpg").write_bytes(image)
                if i % (a.fps*2) == 0:
                    print(round(time.monotonic()-start, 1), item, flush=True)
                if item["phase"] in ("victory", "defeat"):
                    print(item, flush=True)
                    break
                assert not errors, errors
        finally:
            ffmpeg.stdin.close()
            code = ffmpeg.wait()
            if code:
                raise RuntimeError("Video encoding failed.")
        assert not errors, errors
        duration = count / a.fps
        audio = page.evaluate("duration=>capture.streamAudio(duration)", duration)
        with wave.open(str(wav), "wb") as file:
            file.setnchannels(2)
            file.setsampwidth(2)
            file.setframerate(48000)
            file.writeframes(base64.b64decode(audio))
        browser.close()
    dest = ROOT / "media" / "Riftwing.mp4" if a.seconds >= 50 else WORK / "sample.mp4"
    subprocess.run([ff, "-hide_banner", "-y", "-loglevel", "error", "-i", str(raw),
        "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac",
        "-b:a", "192k", "-af", "afade=t=out:st="+str(max(0, duration-.5))+":d=0.5",
        "-movflags", "+faststart", "-shortest", str(dest)], check=True)
    print(count, "frames,", round(duration, 3), "seconds,", dest.stat().st_size, "bytes")
    if a.seconds >= 50:
        assert item['phase'] == 'victory'


if __name__ == "__main__":
    main()
