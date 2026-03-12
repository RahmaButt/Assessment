from sqlalchemy import Column, String, Text, Integer, DateTime
from .database import Base


class Trace(Base):
    __tablename__ = "traces"

    id = Column(String, primary_key=True, index=True)
    user_message = Column(Text)
    bot_response = Column(Text)
    category = Column(String)
    timestamp = Column(DateTime)
    response_time_ms = Column(Integer)