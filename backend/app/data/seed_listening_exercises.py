"""
Seed initial FCE Listening exercises into exam_exercises table.
"""
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal, Base, engine
from app.models.exam import ExamExercise
from app.services.exam.exam_service import SEED_LISTENING_BANK


def seed_listening_exercises():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    try:
        count = 0
        for part, content in SEED_LISTENING_BANK.items():
            sec = f"listening_part{part}"
            exists = db.query(ExamExercise).filter(ExamExercise.section == sec).first()
            if not exists:
                ex = ExamExercise(
                    section=sec,
                    content=content,
                    level="B2"
                )
                db.add(ex)
                count += 1
        db.commit()
        print(f"Successfully seeded {count} listening exercises into exam_exercises!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding listening: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_listening_exercises()
