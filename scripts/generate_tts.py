#!/usr/bin/env python3
"""
Google TTS MP3 Generator for Organic Mechanisms Lab.

Reads `audio/scripts.json` (exported by `scripts/export_narration.mjs`),
generates Chinese MP3 narration clips into `audio/mp3/<audioId>.mp3`,
caches clip hashes in `audio/cache_meta.json`, and writes `audio/manifest.json`.

Engines:
  1. Google Cloud Text-to-Speech REST API (when GOOGLE_TTS_API_KEY is set)
  2. gTTS (Google Translate zh-CN, zero API key required — default)
"""

from __future__ import annotations

import argparse
import base64
import concurrent.futures
import hashlib
import json
import os
import sys
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT_DIR / "audio"
SCRIPTS_PATH = AUDIO_DIR / "scripts.json"
MP3_DIR = AUDIO_DIR / "mp3"
CACHE_META_PATH = AUDIO_DIR / "cache_meta.json"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"

MIN_MP3_BYTES = 1025  # Strict > 1024 bytes validation
MAX_RETRIES = 4
REQUEST_DELAY_SEC = 0.25

_rate_lock = threading.Lock()
_last_request_ts = 0.0


def _throttle(delay_sec: float = REQUEST_DELAY_SEC) -> None:
    """Enforces a gentle minimum interval between outbound TTS requests."""
    global _last_request_ts
    with _rate_lock:
        now = time.monotonic()
        wait = delay_sec - (now - _last_request_ts)
        if wait > 0:
            time.sleep(wait)
        _last_request_ts = time.monotonic()


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def synthesize_google_cloud_tts(
    tts_text: str,
    api_key: str,
    voice_name: str = "cmn-CN-Wavenet-A",
) -> bytes:
    """Synthesizes MP3 audio using Google Cloud Text-to-Speech REST API."""
    url = f"https://texttospeech.googleapis.com/v1/text:synthesize?key={api_key}"
    voices_to_try = [voice_name]
    if voice_name != "cmn-CN-Standard-A":
        voices_to_try.append("cmn-CN-Standard-A")

    last_err: Exception | None = None
    for candidate_voice in voices_to_try:
        payload = {
            "input": {"text": tts_text},
            "voice": {
                "languageCode": "cmn-CN",
                "name": candidate_voice,
            },
            "audioConfig": {
                "audioEncoding": "MP3",
                "speakingRate": 1.0,
                "pitch": 0.0,
            },
        }
        body = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=body,
            headers={"Content-Type": "application/json; charset=utf-8"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                audio_b64 = result.get("audioContent")
                if not audio_b64:
                    raise RuntimeError("Empty audioContent returned by Google Cloud TTS")
                return base64.b64decode(audio_b64)
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            last_err = RuntimeError(
                f"Google Cloud TTS HTTP {exc.code} ({candidate_voice}): {err_body[:300]}"
            )
            # Only fall back to Standard voice on 400/404 voice errors
            if exc.code not in (400, 404):
                raise last_err from exc
        except Exception as exc:
            last_err = exc
            raise

    assert last_err is not None
    raise last_err


def synthesize_gtts(tts_text: str) -> bytes:
    """Synthesizes MP3 audio using gTTS (Google Translate zh-CN)."""
    from io import BytesIO
    from gtts import gTTS  # type: ignore

    buf = BytesIO()
    tts = gTTS(text=tts_text, lang="zh-CN", slow=False)
    tts.write_to_fp(buf)
    return buf.getvalue()


def generate_single_clip(
    clip: dict[str, Any],
    api_key: str,
    voice_name: str,
) -> tuple[str, str, int]:
    """Generates and validates a single MP3 clip with exponential backoff retry."""
    audio_id = clip["audioId"]
    tts_text = (clip.get("ttsText") or clip.get("displayText") or "").strip()
    if not tts_text:
        raise ValueError(f"Clip {audio_id} has empty ttsText")

    out_path = MP3_DIR / f"{audio_id}.mp3"
    tmp_path = MP3_DIR / f".{audio_id}.mp3.tmp"
    text_hash = sha256_text(tts_text)

    last_error: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            _throttle(REQUEST_DELAY_SEC)
            if api_key:
                mp3_bytes = synthesize_google_cloud_tts(
                    tts_text=tts_text,
                    api_key=api_key,
                    voice_name=voice_name,
                )
            else:
                mp3_bytes = synthesize_gtts(tts_text=tts_text)

            if len(mp3_bytes) < MIN_MP3_BYTES:
                raise RuntimeError(
                    f"Generated MP3 too small ({len(mp3_bytes)} bytes < {MIN_MP3_BYTES})"
                )

            tmp_path.write_bytes(mp3_bytes)
            os.replace(tmp_path, out_path)
            return audio_id, text_hash, len(mp3_bytes)

        except Exception as exc:
            last_error = exc
            if tmp_path.exists():
                try:
                    tmp_path.unlink()
                except OSError:
                    pass
            if attempt < MAX_RETRIES:
                backoff = min(20.0, (2 ** (attempt - 1)) * 1.25)
                print(
                    f"  [retry {attempt}/{MAX_RETRIES}] {audio_id} failed ({exc}); "
                    f"sleeping {backoff:.1f}s...",
                    file=sys.stderr,
                    flush=True,
                )
                time.sleep(backoff)

    raise RuntimeError(f"Failed to generate {audio_id} after {MAX_RETRIES} retries: {last_error}")


def load_json_if_exists(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Google TTS MP3 narration clips.")
    parser.add_argument(
        "--scripts",
        type=Path,
        default=SCRIPTS_PATH,
        help="Path to audio/scripts.json",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=1,
        help="Concurrent worker threads (default: 1; use e.g. --workers 3 for faster runs)",
    )
    parser.add_argument(
        "--voice",
        default=os.environ.get("GOOGLE_TTS_VOICE") or "cmn-CN-Wavenet-A",
        help="Google Cloud TTS voice name when GOOGLE_TTS_API_KEY is set (default: cmn-CN-Wavenet-A; e.g. cmn-CN-Neural2-A)",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Ignore cached hashes and regenerate all clips",
    )
    args = parser.parse_args()

    if not args.scripts.exists():
        print(
            f"ERROR: {args.scripts} not found. Run `node scripts/export_narration.mjs` first.",
            file=sys.stderr,
        )
        return 1

    scripts_data = json.loads(args.scripts.read_text(encoding="utf-8"))
    clips: list[dict[str, Any]] = scripts_data.get("clips", [])
    if not clips:
        print("ERROR: audio/scripts.json contains zero clips.", file=sys.stderr)
        return 1

    api_key = os.environ.get("GOOGLE_TTS_API_KEY", "").strip()
    engine_label = (
        f"Google Cloud TTS ({args.voice})"
        if api_key
        else "gTTS (Google Translate zh-CN)"
    )

    if not api_key:
        try:
            import gtts  # noqa: F401
        except ImportError:
            print(
                "ERROR: `gTTS` package is not installed and GOOGLE_TTS_API_KEY is unset. "
                "Install with: pip install gTTS",
                file=sys.stderr,
            )
            return 1

    MP3_DIR.mkdir(parents=True, exist_ok=True)
    cache_meta: dict[str, Any] = load_json_if_exists(CACHE_META_PATH, {"engine": "", "hashes": {}})
    cached_hashes: dict[str, str] = cache_meta.get("hashes", {}) if isinstance(cache_meta, dict) else {}
    cache_engine_matches = cache_meta.get("engine") == engine_label

    to_generate: list[dict[str, Any]] = []
    skipped = 0

    for clip in clips:
        audio_id = clip["audioId"]
        tts_text = (clip.get("ttsText") or clip.get("displayText") or "").strip()
        expected_hash = sha256_text(tts_text)
        mp3_path = MP3_DIR / f"{audio_id}.mp3"

        if (
            not args.force
            and cache_engine_matches
            and cached_hashes.get(audio_id) == expected_hash
            and mp3_path.exists()
            and mp3_path.stat().st_size >= MIN_MP3_BYTES
        ):
            skipped += 1
        else:
            to_generate.append(clip)

    print(
        f"[TTS] Engine: {engine_label} | Total clips: {len(clips)} | "
        f"Cached: {skipped} | To generate: {len(to_generate)}",
        flush=True,
    )

    new_hashes: dict[str, str] = dict(cached_hashes) if cache_engine_matches else {}
    generated_count = 0
    errors: list[str] = []
    workers = max(1, min(8, int(args.workers)))

    if to_generate:
        if workers == 1:
            for idx, clip in enumerate(to_generate, start=1):
                try:
                    audio_id, text_hash, nbytes = generate_single_clip(clip, api_key, args.voice)
                    new_hashes[audio_id] = text_hash
                    generated_count += 1
                    print(
                        f"  [{idx}/{len(to_generate)}] OK {audio_id}.mp3 ({nbytes:,} bytes)",
                        flush=True,
                    )
                except Exception as exc:
                    errors.append(str(exc))
                    print(f"  [{idx}/{len(to_generate)}] FAIL {exc}", file=sys.stderr, flush=True)
        else:
            with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as executor:
                future_map = {
                    executor.submit(generate_single_clip, clip, api_key, args.voice): clip
                    for clip in to_generate
                }
                done = 0
                for fut in concurrent.futures.as_completed(future_map):
                    done += 1
                    try:
                        audio_id, text_hash, nbytes = fut.result()
                        new_hashes[audio_id] = text_hash
                        generated_count += 1
                        print(
                            f"  [{done}/{len(to_generate)}] OK {audio_id}.mp3 ({nbytes:,} bytes)",
                            flush=True,
                        )
                    except Exception as exc:
                        errors.append(str(exc))
                        print(f"  [{done}/{len(to_generate)}] FAIL {exc}", file=sys.stderr, flush=True)

    # Prune stale hashes and build manifest only for verified valid MP3 files
    valid_ids = {clip["audioId"] for clip in clips}
    pruned_hashes = {k: v for k, v in new_hashes.items() if k in valid_ids}

    manifest_clips: dict[str, str] = {}
    for clip in clips:
        audio_id = clip["audioId"]
        mp3_path = MP3_DIR / f"{audio_id}.mp3"
        if mp3_path.exists() and mp3_path.stat().st_size >= MIN_MP3_BYTES:
            manifest_clips[audio_id] = f"./audio/mp3/{audio_id}.mp3"

    cache_payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "engine": engine_label,
        "hashes": pruned_hashes,
    }
    CACHE_META_PATH.write_text(
        json.dumps(cache_payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    manifest_payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "engine": engine_label,
        "clipCount": len(manifest_clips),
        "clips": manifest_clips,
    }
    MANIFEST_PATH.write_text(
        json.dumps(manifest_payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(
        f"[TTS] Done: generated={generated_count}, cached={skipped}, "
        f"manifest_clips={len(manifest_clips)}/{len(clips)}",
        flush=True,
    )

    if errors:
        print(f"ERROR: {len(errors)} clip(s) failed to generate.", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())
