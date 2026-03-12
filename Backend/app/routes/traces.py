from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import uuid
from datetime import datetime
import time

from ..database import get_db
from ..models import Trace
from ..schemas import TraceCreate
from ..llm import classify_trace, generate_chatbot_response

router = APIRouter()


@router.post("/traces")
def create_trace(trace: TraceCreate, db: Session = Depends(get_db)):

    category = classify_trace(trace.user_message, trace.bot_response)

    new_trace = Trace(
        id=str(uuid.uuid4()),
        user_message=trace.user_message,
        bot_response=trace.bot_response,
        category=category,
        timestamp=datetime.utcnow(),
        response_time_ms=trace.response_time_ms
    )

    db.add(new_trace)
    db.commit()
    db.refresh(new_trace)

    return new_trace


@router.post("/chat")
def chat(payload: dict, db: Session = Depends(get_db)):
    """Generate a chatbot response, save a trace, and return the response."""
    user_message = payload.get("user_message", "")

    start = time.time()
    bot_response = generate_chatbot_response(user_message)
    response_time_ms = int((time.time() - start) * 1000)

    category = classify_trace(user_message, bot_response)

    new_trace = Trace(
        id=str(uuid.uuid4()),
        user_message=user_message,
        bot_response=bot_response,
        category=category,
        timestamp=datetime.utcnow(),
        response_time_ms=response_time_ms,
    )

    db.add(new_trace)
    db.commit()
    db.refresh(new_trace)

    return {"bot_response": bot_response, "trace": new_trace}


@router.get("/traces")
def get_traces(category: str = None, db: Session = Depends(get_db)):

    query = db.query(Trace)

    if category:
        query = query.filter(Trace.category == category)

    return query.order_by(Trace.timestamp.desc()).all()