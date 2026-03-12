from datetime import datetime
import uuid
from .database import SessionLocal, engine
from .models import Trace, Base

# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

seed_data = [
("Why was I charged twice?", "Please contact billing support.", "Billing"),
("How do I update payment method?", "Go to billing settings.", "Billing"),
("Can I get a refund?", "Refund request submitted.", "Refund"),
("I want my money back", "Refund initiated.", "Refund"),
("I forgot my password", "Reset password link sent.", "Account Access"),
("My account is locked", "Please verify your email.", "Account Access"),
("Cancel my subscription", "Subscription canceled.", "Cancellation"),
("I want to downgrade", "Plan downgraded.", "Cancellation"),
("What features are included?", "Here are the features.", "General Inquiry"),
("Do you support PayPal?", "Yes we support PayPal.", "General Inquiry"),
]

for msg, resp, cat in seed_data:

    t = Trace(
        id=str(uuid.uuid4()),
        user_message=msg,
        bot_response=resp,
        category=cat,
        timestamp=datetime.utcnow(),
        response_time_ms=1200
    )

    db.add(t)

db.commit()