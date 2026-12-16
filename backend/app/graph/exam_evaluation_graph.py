import json
import logging
from typing import Any, Dict, List, Literal, Optional, TypedDict
from langgraph.graph import END, START, StateGraph

logger = logging.getLogger(__name__)


class ExamEvaluationState(TypedDict):
    mode: Literal["writing", "speaking"]
    system_prompt: str
    user_prompt: str
    text: str
    target_words: List[str]
    part: int
    format_type: Optional[str]
    exercise_prompt: str

    # Computed in preprocess
    word_count: int
    word_count_valid: bool
    used_target_words: List[str]
    missed_target_words: List[str]

    # Rubric evaluation & retry
    attempt: int
    max_attempts: int
    raw_json: str
    parsed_data: Dict[str, Any]
    evaluation_valid: bool
    validation_error: Optional[str]

    # Normalized outputs
    scores: Dict[str, int]
    total_score: int
    passed: bool
    error_entries: List[Dict[str, Any]]


def build_exam_evaluation_graph(ai_service):
    """
    Builds a LangGraph workflow for Cambridge FCE Writing & Speaking evaluation:
    START -> preprocess -> evaluate_rubric -> (retry evaluate_rubric | extract_feedback) -> END
    """

    async def preprocess_node(state: ExamEvaluationState) -> Dict[str, Any]:
        text = state.get("text") or ""
        words = text.split()
        word_count = len(words)
        word_count_valid = 140 <= word_count <= 190

        text_lower = text.lower()
        target_words = state.get("target_words") or []
        used = [w for w in target_words if w.lower() in text_lower]
        missed = [w for w in target_words if w not in used]

        return {
            "word_count": word_count,
            "word_count_valid": word_count_valid,
            "used_target_words": used,
            "missed_target_words": missed,
        }

    async def evaluate_rubric_node(state: ExamEvaluationState) -> Dict[str, Any]:
        attempt = state.get("attempt", 0) + 1
        prompt = state["user_prompt"]
        if attempt > 1 and state.get("validation_error"):
            prompt = (
                f"{prompt}\n\n"
                f"Previous response could not be parsed ({state['validation_error']}). "
                "Return strictly valid JSON matching the requested schema."
            )

        raw_json = await ai_service._call_llm(
            prompt, state["system_prompt"], json_format=True
        )
        try:
            parsed = json.loads(raw_json)
            if not isinstance(parsed, dict):
                raise ValueError("Evaluation output must be a JSON object.")
            return {
                "raw_json": raw_json,
                "parsed_data": parsed,
                "attempt": attempt,
                "evaluation_valid": True,
                "validation_error": None,
            }
        except Exception as exc:
            logger.warning(
                "Exam evaluation JSON parse failed (attempt %s/%s): %s",
                attempt,
                state.get("max_attempts", 2),
                exc,
            )
            return {
                "raw_json": raw_json,
                "parsed_data": {},
                "attempt": attempt,
                "evaluation_valid": False,
                "validation_error": str(exc),
            }

    def route_after_rubric(state: ExamEvaluationState) -> str:
        if state.get("evaluation_valid"):
            return "valid"
        if state.get("attempt", 1) >= state.get("max_attempts", 2):
            return "max_retries"
        return "retry"

    async def extract_feedback_node(state: ExamEvaluationState) -> Dict[str, Any]:
        data = state.get("parsed_data") or {}
        mode = state["mode"]
        error_entries: List[Dict[str, Any]] = []

        if mode == "writing":
            raw_scores = data.get(
                "scores",
                {
                    "Content": 3,
                    "CommunicativeAchievement": 3,
                    "Organisation": 3,
                    "Language": 3,
                },
            )
            scores = {
                k: max(1, min(5, int(v))) if str(v).isdigit() else 3
                for k, v in raw_scores.items()
            }
            total_score = sum(scores.values())
            passed = total_score >= 12

            for c in data.get("corrections", []):
                orig = c.get("original") or ""
                corr = c.get("correction") or ""
                error_entries.append(
                    {
                        "source_exercise": "writing_fce",
                        "error_category": c.get("category") or "writing_grammar",
                        "error_type": "exercise",
                        "word_name": orig or corr,
                        "user_input": orig,
                        "correct_answer": corr,
                        "explanation": c.get("explanation"),
                        "exercise_data": {
                            "part": state.get("part"),
                            "format_type": state.get("format_type"),
                            "prompt": state.get("exercise_prompt"),
                        },
                    }
                )
        else:
            score_estimate = int(data.get("score_estimate", 3))
            scores = {"SpeakingEstimate": score_estimate}
            total_score = score_estimate
            passed = score_estimate >= 3

            for gf in data.get("grammar_feedback", []):
                orig = gf.get("original") or ""
                corr = gf.get("correction") or ""
                error_entries.append(
                    {
                        "source_exercise": f"speaking_part{state.get('part')}",
                        "error_category": "speaking_grammar",
                        "error_type": "exercise",
                        "word_name": orig or corr,
                        "user_input": orig,
                        "correct_answer": corr,
                        "explanation": gf.get("explanation"),
                        "exercise_data": None,
                    }
                )

            for pt in data.get("pronunciation_tips", []):
                word = pt.get("word") or ""
                spoken = pt.get("user_spoken") or word
                phonetic = pt.get("spanish_phonetic") or word
                error_entries.append(
                    {
                        "source_exercise": f"speaking_part{state.get('part')}",
                        "error_category": "speaking_pronunciation",
                        "error_type": "word",
                        "word_name": word,
                        "user_input": spoken,
                        "correct_answer": phonetic,
                        "explanation": pt.get("feedback"),
                        "exercise_data": None,
                    }
                )

        return {
            "scores": scores,
            "total_score": total_score,
            "passed": passed,
            "error_entries": error_entries,
        }

    builder = StateGraph(ExamEvaluationState)
    builder.add_node("preprocess", preprocess_node)
    builder.add_node("evaluate_rubric", evaluate_rubric_node)
    builder.add_node("extract_feedback", extract_feedback_node)

    builder.add_edge(START, "preprocess")
    builder.add_edge("preprocess", "evaluate_rubric")
    builder.add_conditional_edges(
        "evaluate_rubric",
        route_after_rubric,
        {
            "valid": "extract_feedback",
            "retry": "evaluate_rubric",
            "max_retries": "extract_feedback",
        },
    )
    builder.add_edge("extract_feedback", END)

    return builder.compile()
