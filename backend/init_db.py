
from database import engine, Base
from models import OperationLog

Base.metadata.create_all(bind=engine)

print("MailProof database tables created successfully!")
