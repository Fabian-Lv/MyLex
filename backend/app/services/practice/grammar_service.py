import json
import os
from app.schemas.grammar_schema import GrammarTopicResponse


class GrammarService:
    def __init__(self):
        from app.core.paths import APP_DIR
        base_dir = APP_DIR
        self.theory_dir = os.path.join(base_dir, "data", "grammar_theory")
        self.data_path = os.path.join(base_dir, "data", "grammar_topics.json")
        self.theory_path = os.path.join(base_dir, "data", "grammar_theory.json")
        self._load_data()

    def _format_theory_markdown(self, data: dict) -> str:
        parts = []
        if data.get("summary"):
            parts.append(data["summary"])
        for sec in data.get("sections", []):
            if sec.get("concept"):
                parts.append(f"### {sec['concept']}")
            if sec.get("content"):
                parts.append(sec["content"])
            for rule in sec.get("rules", []):
                if isinstance(rule, dict):
                    word = rule.get("word", "")
                    text = rule.get("rule", "")
                    parts.append(f"- **{word}**: {text}" if word else f"- {text}")
                elif isinstance(rule, str):
                    parts.append(f"- {rule}")
        return "\n\n".join(parts) if parts else ""

    def _load_data(self):
        self.grammar_data = {}
        self.theory_data = {}

        if os.path.exists(self.theory_dir):
            loaded = []
            for filename in os.listdir(self.theory_dir):
                if filename.endswith(".json"):
                    filepath = os.path.join(self.theory_dir, filename)
                    try:
                        with open(filepath, "r", encoding="utf-8") as f:
                            data = json.load(f)
                        loaded.append(data)
                    except Exception:
                        continue
            loaded.sort(key=lambda x: x.get("order_index", 999))
            en_topics = []
            en_theory = {}
            for item in loaded:
                slug = item.get("topic_slug")
                if not slug:
                    continue
                en_topics.append({
                    "id": slug,
                    "title": item.get("title", slug),
                    "description": item.get("summary", ""),
                    "supported_dynamics": [
                        "matching",
                        "sentence_ordering",
                        "multiple_choice",
                        "fill_in_blank",
                        "transformation",
                    ],
                })
                en_theory[slug] = self._format_theory_markdown(item)
            self.grammar_data["en"] = en_topics
            self.theory_data["en"] = en_theory
            return

        if os.path.exists(self.data_path):
            with open(self.data_path, "r", encoding="utf-8") as f:
                self.grammar_data = json.load(f)

        if os.path.exists(self.theory_path):
            with open(self.theory_path, "r", encoding="utf-8") as f:
                self.theory_data = json.load(f)

    def get_topics_by_language(self, language_code: str) -> list[GrammarTopicResponse]:
        topics_raw = self.grammar_data.get(language_code, [])
        theory_raw = self.theory_data.get(language_code, {})

        results = []
        for topic in topics_raw:
            topic_dict = dict(topic)
            topic_id = topic_dict.get("id")
            topic_dict["theory"] = theory_raw.get(topic_id)
            results.append(GrammarTopicResponse(**topic_dict))

        return results


grammar_service = GrammarService()
