import json
import logging
from typing import Any, Dict, List, Literal, Optional, TypedDict
from langgraph.graph import END, START, StateGraph

logger = logging.getLogger(__name__)


class ExerciseGenerationState(TypedDict):
    mode: Literal["use_of_english", "adaptive_writing"]
    system_prompt: str
    user_prompt: str
    temperature: float
    expected_count: int
    target_word_names: List[str]
    attempt: int
    max_attempts: int
    raw_response: str
    parsed_data: Any
    validation_errors: List[str]
    is_valid: bool


def _validate_uoe_payload(
    data: Any, expected_count: int, target_word_names: List[str]
) -> List[str]:
    errors: List[str] = []
    if isinstance(data, dict) and "exercises" in data:
        items = data["exercises"]
    elif isinstance(data, list):
        items = data
    else:
        return ["Response JSON must be a list or an object with an 'exercises' list."]

    if not isinstance(items, list) or len(items) == 0:
        return ["'exercises' must be a non-empty list."]

    if expected_count > 0 and len(items) < expected_count:
        errors.append(
            f"Expected {expected_count} exercises, got {len(items)}."
        )

    combined_text_parts: List[str] = []
    for idx, item in enumerate(items):
        if not isinstance(item, dict):
            errors.append(f"Exercise #{idx + 1} is not a JSON object.")
            continue
        expected_answer = str(item.get("expected_answer") or "").strip()
        if not expected_answer:
            errors.append(f"Exercise #{idx + 1} has an empty 'expected_answer'.")
        combined_text_parts.append(
            " ".join(
                [
                    str(item.get("word_name") or ""),
                    str(item.get("context_sentence") or ""),
                    expected_answer,
                ]
            ).lower()
        )

    if target_word_names:
        blob = " ".join(combined_text_parts)
        missing = [w for w in target_word_names if w.strip().lower() not in blob]
        if missing:
            errors.append(
                f"Missing required target vocabulary words: {', '.join(missing)}."
            )

    return errors


def _validate_adaptive_writing_payload(
    data: Any, target_word_names: List[str]
) -> List[str]:
    if not isinstance(data, dict):
        return ["Response JSON must be an object."]

    errors: List[str] = []
    text_to_translate = str(data.get("text_to_translate") or "").strip()
    if not text_to_translate:
        errors.append("'text_to_translate' must be a non-empty string.")

    reference = str(data.get("reference_translation") or "").strip()
    if target_word_names and reference:
        ref_lower = reference.lower()
        missing = [w for w in target_word_names if w.strip().lower() not in ref_lower]
        if missing:
            errors.append(
                f"'reference_translation' should naturally include target words: {', '.join(missing)}."
            )

    return errors


def build_exercise_generation_graph(ai_service):
    """
    Builds a self-correcting LangGraph workflow for exercise/prompt generation:
    START -> generate_draft -> validate_constraints -> (retry generate_draft | END)
    """

    async def generate_draft_node(state: ExerciseGenerationState) -> Dict[str, Any]:
        attempt = state.get("attempt", 0) + 1
        prompt = state["user_prompt"]

        if attempt > 1 and state.get("validation_errors"):
            feedback = "\n".join(f"- {err}" for err in state["validation_errors"])
            prompt = (
                f"{prompt}\n\n"
                f"IMPORTANT CORRECTION FROM PREVIOUS ATTEMPT (Attempt {attempt}):\n"
                f"Fix the following issues in your JSON output:\n{feedback}"
            )

        raw_response = await ai_service._call_llm(
            prompt=prompt,
            system_prompt=state["system_prompt"],
            json_format=True,
            temp=state.get("temperature", 0.3),
        )
        return {"raw_response": raw_response, "attempt": attempt}

    async def validate_constraints_node(state: ExerciseGenerationState) -> Dict[str, Any]:
        raw = state.get("raw_response", "")
        try:
            parsed = json.loads(raw)
        except Exception as exc:
            return {
                "parsed_data": None,
                "validation_errors": [f"Invalid JSON: {exc}"],
                "is_valid": False,
            }

        if state["mode"] == "use_of_english":
            errors = _validate_uoe_payload(
                parsed,
                state.get("expected_count", 0),
                state.get("target_word_names", []),
            )
            normalized = (
                parsed["exercises"]
                if isinstance(parsed, dict) and "exercises" in parsed
                else parsed
            )
        else:
            errors = _validate_adaptive_writing_payload(
                parsed, state.get("target_word_names", [])
            )
            normalized = parsed

        if errors:
            logger.info(
                "Exercise generation validation failed (attempt %s/%s): %s",
                state.get("attempt"),
                state.get("max_attempts"),
                errors,
            )

        return {
            "parsed_data": normalized,
            "validation_errors": errors,
            "is_valid": len(errors) == 0,
        }

    def route_after_validation(state: ExerciseGenerationState) -> str:
        if state.get("is_valid"):
            return "valid"
        if state.get("attempt", 1) >= state.get("max_attempts", 2):
            return "max_retries"
        return "retry"

    builder = StateGraph(ExerciseGenerationState)
    builder.add_node("generate_draft", generate_draft_node)
    builder.add_node("validate_constraints", validate_constraints_node)

    builder.add_edge(START, "generate_draft")
    builder.add_edge("generate_draft", "validate_constraints")
    builder.add_conditional_edges(
        "validate_constraints",
        route_after_validation,
        {"valid": END, "retry": "generate_draft", "max_retries": END},
    )

    return builder.compile()
