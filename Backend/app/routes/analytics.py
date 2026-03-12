from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Trace

router = APIRouter()


@router.get("/analytics")
def analytics(db: Session = Depends(get_db)):

    traces = db.query(Trace).all()

    total = len(traces)

    category_counts = {}

    total_response = 0

    for t in traces:
        category_counts[t.category] = category_counts.get(t.category, 0) + 1
        total_response += t.response_time_ms

    breakdown = {}

    for k, v in category_counts.items():
        breakdown[k] = {
            "count": v,
            "percentage": round((v / total) * 100, 2)
        }

    avg_response = total_response / total if total else 0

    return {
        "total_traces": total,
        "category_breakdown": breakdown,
        "avg_response_time": avg_response
    }