"""
Pre-generates MP3 narration clips for all grammar theory presentations using OpenAI TTS.

Each slide segment gets its own MP3 file under:
    backend/app/data/theory_audio/<language>/<topic_slug>/<segment_id>.mp3

Usage (from project root or backend/):
    python backend/app/data/generate_theory_audio.py
    python backend/app/data/generate_theory_audio.py --language en --slug conditionals --force
"""
import argparse
import asyncio
import glob
import json
import os
import sys
from typing import Dict, List, Tuple

from dotenv import load_dotenv
from openai import AsyncOpenAI

DATA_DIR = os.path.dirname(os.path.abspath(__file__))
THEORY_DIR = os.path.join(DATA_DIR, "grammar_theory")
THEORY_AUDIO_DIR = os.path.join(DATA_DIR, "theory_audio")
BACKEND_DIR = os.path.dirname(os.path.dirname(DATA_DIR))


def normalize_rule(rule_entry, concept_examples=None) -> Dict:
    if concept_examples is None:
        concept_examples = []
    if isinstance(rule_entry, dict):
        return {
            "word": rule_entry.get("word") or "Grammar Rule",
            "rule": rule_entry.get("rule") or "",
            "examples": rule_entry.get("examples") or rule_entry.get("Examples") or [],
        }
    text = str(rule_entry or "")
    colon_idx = text.find(":")
    if 0 < colon_idx < 60:
        return {
            "word": text[:colon_idx].strip(),
            "rule": text[colon_idx + 1 :].strip(),
            "examples": concept_examples,
        }
    return {"word": "Grammar Rule", "rule": text, "examples": concept_examples}


def extract_segments(theory: Dict) -> List[Tuple[str, str]]:
    """Extracts ordered (segment_id, narration_text) pairs matching frontend buildSlides.js."""
    segments: List[Tuple[str, str]] = []

    raw_concepts = theory.get("concepts") or []
    if not raw_concepts and theory.get("sections"):
        raw_concepts = [
            {
                "concept": s.get("heading", "Grammar Concept"),
                "content": s.get("description", ""),
                "rules": s.get("rules", []),
                "examples": s.get("examples", []),
            }
            for s in theory["sections"]
        ]

    concepts = []
    for c in raw_concepts:
        c_examples = c.get("examples") or []
        norm_rules = [normalize_rule(r, c_examples) for r in (c.get("rules") or [])]
        concepts.append({**c, "normalized_rules": norm_rules})

    mistakes = theory.get("common_mistakes") or []
    title = theory.get("title") or "Grammar Theory"
    summary = theory.get("summary") or ""
    total_rules = sum(len(c["normalized_rules"]) for c in concepts)

    # 1. Intro Slide
    intro_text = f"{title}. {summary}".strip()
    if intro_text:
        segments.append(("intro_main", intro_text))
    for c_idx, c in enumerate(concepts):
        segments.append((f"intro_concept_{c_idx}", f"Concept {c_idx + 1}: {c.get('concept', '')}."))

    # 2. Concept Map & Rule Slides
    for c_idx, c in enumerate(concepts):
        segments.append(
            (f"concept_{c_idx}_main", f"Concept {c_idx + 1}: {c.get('concept', '')}. {c.get('content', '')}".strip())
        )
        for r_idx, r in enumerate(c["normalized_rules"]):
            segments.append((f"concept_{c_idx}_node_{r_idx}", f"Rule {r_idx + 1}: {r['word']}."))

        for r_idx, r in enumerate(c["normalized_rules"]):
            segments.append((f"rule_{c_idx}_{r_idx}_main", f"{r['word']}. {r['rule']}".strip()))
            for e_idx, ex in enumerate(r["examples"]):
                if isinstance(ex, dict):
                    sentence = ex.get("sentence", "")
                    explanation = ex.get("explanation", "")
                else:
                    sentence = str(ex)
                    explanation = ""
                ex_text = f"Example {e_idx + 1}: {sentence}"
                if explanation:
                    ex_text = f"{ex_text}. {explanation}"
                segments.append((f"rule_{c_idx}_{r_idx}_ex_{e_idx}", ex_text.strip()))

    # 3. Common Mistakes Slides
    for m_idx, m in enumerate(mistakes):
        segments.append(
            (
                f"mistake_{m_idx}_intro",
                f"Common pitfall {m_idx + 1}. Pay close attention to this high-frequency error.",
            )
        )
        segments.append((f"mistake_{m_idx}_wrong", f"Avoid saying: {m.get('mistake', '')}"))
        segments.append((f"mistake_{m_idx}_correct", f"Instead, say: {m.get('correction', '')}"))
        if m.get("why"):
            segments.append((f"mistake_{m_idx}_why", str(m["why"]).strip()))

    # 4. Completion Slide
    segments.append(
        (
            "completion",
            f"Theory presentation completed! You have reviewed all {len(concepts)} concepts, "
            f"{total_rules} rules, and {len(mistakes)} common examination traps for {title}.",
        )
    )

    return [(seg_id, text) for seg_id, text in segments if text.strip()]


async def synthesize_segment(
    client: AsyncOpenAI,
    semaphore: asyncio.Semaphore,
    out_path: str,
    text: str,
    voice: str,
    force: bool,
) -> str:
    if os.path.exists(out_path) and os.path.getsize(out_path) > 0 and not force:
        return "skipped"

    async with semaphore:
        for attempt in range(3):
            try:
                response = await client.audio.speech.create(
                    model="tts-1",
                    voice=voice,
                    input=text[:4000],
                    response_format="mp3",
                )
                os.makedirs(os.path.dirname(out_path), exist_ok=True)
                with open(out_path, "wb") as f:
                    f.write(response.content)
                return "generated"
            except Exception as exc:
                if attempt == 2:
                    print(f"[ERROR] Failed {out_path}: {exc}", file=sys.stderr)
                    return "failed"
                await asyncio.sleep(1.5 * (attempt + 1))
    return "failed"


async def main() -> None:
    parser = argparse.ArgumentParser(description="Generate pre-saved TTS audio for grammar theory slides.")
    parser.add_argument("--slug", help="Only generate for a specific topic_slug")
    parser.add_argument("--language", default="en", help="Target language code (default: en)")
    parser.add_argument("--voice", default="nova", help="OpenAI TTS voice (default: nova)")
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    parser.add_argument("--concurrency", type=int, default=8, help="Max concurrent OpenAI TTS requests")
    args = parser.parse_args()

    load_dotenv(os.path.join(BACKEND_DIR, ".env"))
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raw_keys = os.getenv("OPENAI_API_KEYS", "")
        api_key = raw_keys.split(",")[0].strip() if raw_keys else ""
    if not api_key:
        print("Error: OPENAI_API_KEY is not configured in backend/.env", file=sys.stderr)
        sys.exit(1)

    client = AsyncOpenAI(api_key=api_key)
    semaphore = asyncio.Semaphore(args.concurrency)

    pattern = os.path.join(THEORY_DIR, f"{args.slug}.json" if args.slug else "*.json")
    files = sorted(glob.glob(pattern))
    if not files:
        print(f"No theory files matched: {pattern}", file=sys.stderr)
        sys.exit(1)

    tasks = []
    for filepath in files:
        with open(filepath, "r", encoding="utf-8") as f:
            theory = json.load(f)
        slug = theory.get("topic_slug") or os.path.basename(filepath).replace(".json", "")
        lang = (theory.get("language") or args.language or "en").strip().lower()
        segments = extract_segments(theory)
        topic_dir = os.path.join(THEORY_AUDIO_DIR, lang, slug)
        for seg_id, text in segments:
            out_path = os.path.join(topic_dir, f"{seg_id}.mp3")
            tasks.append(synthesize_segment(client, semaphore, out_path, text, args.voice, args.force))

    print(f"Processing {len(tasks)} audio segments across {len(files)} topic(s) with voice='{args.voice}'...")
    results = await asyncio.gather(*tasks)
    generated = results.count("generated")
    skipped = results.count("skipped")
    failed = results.count("failed")
    print(f"Done! Generated: {generated}, Skipped (already existed): {skipped}, Failed: {failed}")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
