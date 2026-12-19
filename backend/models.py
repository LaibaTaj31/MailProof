
from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime, timezone

from database import Base


class OperationLog(Base):

    __tablename__ = "operation_logs"

    id = Column(Integer, primary_key=True, index=True)

    operation = Column(String(50), nullable=False)

    message_hash = Column(String(64), nullable=False)

    result = Column(String(50), nullable=False)

    algorithm = Column(String(100), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
