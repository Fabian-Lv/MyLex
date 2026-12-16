from app.services.exam.exam_base import ExamBaseService
from app.services.exam.listening_service import ListeningExamMixin
from app.services.exam.reading_service import ReadingExamMixin
from app.services.exam.speaking_service import SpeakingExamMixin
from app.services.exam.writing_exam_service import WritingExamMixin


class ExamService(
    ReadingExamMixin,
    WritingExamMixin,
    ListeningExamMixin,
    SpeakingExamMixin,
    ExamBaseService,
):
    """Unified Cambridge FCE Exam service composed from section-specific mixins."""


exam_service = ExamService()
