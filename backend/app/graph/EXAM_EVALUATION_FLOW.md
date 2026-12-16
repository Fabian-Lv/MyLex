# Flujo de LangGraph: Evaluación FCE por Rúbrica (Writing & Speaking)

Este grafo estructura la evaluación de exámenes Cambridge FCE en etapas claras: preprocesado de métricas, evaluación por rúbrica con reintento ante JSON inválido, y extracción normalizada de errores para analíticas.

## Archivos involucrados

- **Grafo y Estado:** [`exam_evaluation_graph.py`](exam_evaluation_graph.py) (`build_exam_evaluation_graph`, `ExamEvaluationState`)
- **Consumidor:**
  - [`ExamService.evaluate_writing_fce`](../services/exam_service.py) (`mode="writing"`)
  - [`ExamService.analyze_speaking`](../services/exam_service.py) (`mode="speaking"`)

---

## Diagrama de Estados

```mermaid
flowchart TD
    START([START]) --> preprocess[preprocess]
    preprocess --> evaluate_rubric[evaluate_rubric]

    evaluate_rubric -->|evaluation_valid == True| extract_feedback[extract_feedback]
    evaluate_rubric -->|evaluation_valid == False y attempt < max_attempts| evaluate_rubric
    evaluate_rubric -->|attempt >= max_attempts| extract_feedback

    extract_feedback --> END1([END])
```

---

## Ejecución Paso a Paso

### Paso 1: `preprocess` (`preprocess_node`)
- **Qué hace:**
  1. Calcula `word_count` del texto o transcripción y valida si está en el rango FCE (`140 <= word_count <= 190`).
  2. Comprueba qué `target_words` fueron utilizadas (`used_target_words`) y cuáles faltaron (`missed_target_words`).
- **Transición:** Siempre pasa a `evaluate_rubric`.

---

### Paso 2: `evaluate_rubric` (`evaluate_rubric_node`)
- **Qué hace:**
  1. Incrementa `attempt` en `+1`. Si es un reintento, añade el error de parseo previo al prompt exigiendo JSON válido.
  2. Llama a `ai_service._call_llm(..., json_format=True)` con los criterios de la rúbrica FCE.
  3. Valida que la respuesta sea un objeto JSON válido y marca `evaluation_valid = True/False`.
- **Transición condicional (`route_after_rubric`):**
  - Si `evaluation_valid == True` → **`extract_feedback`**.
  - Si `evaluation_valid == False` y `attempt < max_attempts` (`2`) → reintenta **`evaluate_rubric`**.
  - Si alcanza `max_attempts` → **`extract_feedback`** (con fallback seguro).

---

### Paso 3: `extract_feedback` (`extract_feedback_node`)
- **Qué hace:**
  1. **En `mode == "writing"`:**
     - Normaliza y acota al rango `1..5` las 4 puntuaciones de la rúbrica Cambridge (`Content`, `CommunicativeAchievement`, `Organisation`, `Language`), calcula `total_score` y determina `passed` (`total_score >= 12`).
     - Transforma `corrections` en una lista estructurada `error_entries` lista para persistirse en `ErrorLog`.
  2. **En `mode == "speaking"`:**
     - Extrae `score_estimate`, determina `passed` (`score_estimate >= 3`) y normaliza tanto `grammar_feedback` como `pronunciation_tips` en `error_entries`.
- **Transición:** Siempre pasa a **`END`**.

---

### Paso 4: Persistencia en `ExamService`
Con el estado final del grafo, `ExamService` guarda los `error_entries` en `ErrorLog`, actualiza el dominio de palabras usadas en `WordStatsRepository` y registra el intento en `UserExerciseHistory`.
