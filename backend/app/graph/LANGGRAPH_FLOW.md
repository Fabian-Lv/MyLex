# Flujos Activos de LangGraph (`app/graph`)

Este directorio contiene las máquinas de estados de **LangGraph** activas en producción:

1. **[Generación y Auto-Validación de Ejercicios (`EXERCISE_GENERATION_FLOW.md`)](EXERCISE_GENERATION_FLOW.md)**
   - Implementado en [`exercise_generation_graph.py`](exercise_generation_graph.py).
   - Usado por [`UseOfEnglishService`](../services/use_of_english_service.py) y [`AdaptiveWritingService`](../services/adaptive_writing_service.py).
2. **[Evaluación FCE por Rúbrica (`EXAM_EVALUATION_FLOW.md`)](EXAM_EVALUATION_FLOW.md)**
   - Implementado en [`exam_evaluation_graph.py`](exam_evaluation_graph.py).
   - Usado por [`ExamService`](../services/exam_service.py) para **Writing FCE** y **Speaking FCE**.
