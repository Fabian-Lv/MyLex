from typing import List
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.writing import WritingDocument
from app.schemas.writing_schema import DocumentCreate, DocumentUpdate


class WritingService:
    """Encapsulates CRUD operations for user writing documents."""

    def __init__(self, db: Session):
        self.db = db

    def get_user_documents(self, user_id: str) -> List[WritingDocument]:
        return (
            self.db.query(WritingDocument)
            .filter(WritingDocument.user_id == user_id)
            .all()
        )

    def create_document(self, user_id: str, doc_in: DocumentCreate) -> WritingDocument:
        new_doc = WritingDocument(
            user_id=user_id,
            title=doc_in.title,
            content=doc_in.content,
            target_language=doc_in.target_language,
        )
        self.db.add(new_doc)
        self.db.commit()
        self.db.refresh(new_doc)
        return new_doc

    def get_document(self, user_id: str, doc_id: int) -> WritingDocument:
        doc = (
            self.db.query(WritingDocument)
            .filter(
                WritingDocument.id == doc_id,
                WritingDocument.user_id == user_id,
            )
            .first()
        )
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")
        return doc

    def update_document(
        self, user_id: str, doc_id: int, doc_in: DocumentUpdate
    ) -> WritingDocument:
        doc = self.get_document(user_id, doc_id)

        if doc_in.title is not None:
            doc.title = doc_in.title
        if doc_in.content is not None:
            doc.content = doc_in.content
        if doc_in.target_language is not None:
            doc.target_language = doc_in.target_language

        self.db.commit()
        self.db.refresh(doc)
        return doc

    def delete_document(self, user_id: str, doc_id: int) -> dict:
        doc = self.get_document(user_id, doc_id)
        self.db.delete(doc)
        self.db.commit()
        return {"status": True, "message": "Document deleted"}
