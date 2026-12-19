
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.exceptions import InvalidSignature

from database import SessionLocal
from models import OperationLog

import hashlib
import base64


# Create application
app = FastAPI(
    title="MailProof",
    description="Secure Email Signing and Verification Simulator",
    version="1.0"
)


# Connect React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Input for signing
class SignRequest(BaseModel):
    message: str
    private_key: str


# Input for verification
class VerifyRequest(BaseModel):
    message: str
    signature: str
    public_key: str


# Save operation in PostgreSQL
def save_operation(operation, message_hash, result):

    db = SessionLocal()

    try:
        record = OperationLog(
            operation=operation,
            message_hash=message_hash,
            result=result,
            algorithm="RSA-PSS with SHA-256"
        )

        db.add(record)
        db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


# Generate RSA keys
@app.post("/api/generate-keys")
def generate_keys():

    private_key = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048
    )

    public_key = private_key.public_key()

    private_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption()
    )

    public_pem = public_key.public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo
    )

    return {
        "private_key": private_pem.decode("utf-8"),
        "public_key": public_pem.decode("utf-8")
    }


# Calculate SHA-256 hash
def calculate_hash(message):

    message_bytes = message.encode("utf-8")

    return hashlib.sha256(message_bytes).hexdigest()


# Sign email
@app.post("/api/sign")
def sign_message(data: SignRequest):

    if not data.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Email message cannot be empty."
        )

    try:

        private_key = serialization.load_pem_private_key(
            data.private_key.encode("utf-8"),
            password=None
        )

        if not isinstance(private_key, rsa.RSAPrivateKey):
            raise ValueError("RSA private key required.")

        message_bytes = data.message.encode("utf-8")

        signature = private_key.sign(
            message_bytes,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH
            ),
            hashes.SHA256()
        )

        signature_base64 = base64.b64encode(
            signature
        ).decode("utf-8")

        message_hash = calculate_hash(data.message)

        save_operation(
            operation="SIGN",
            message_hash=message_hash,
            result="Signed Successfully"
        )

        return {
            "message": data.message,
            "hash": message_hash,
            "signature": signature_base64,
            "algorithm": "RSA-PSS with SHA-256",
            "status": "Signed Successfully"
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid private key, signing, or database error."
        )


# Verify email signature
@app.post("/api/verify")
def verify_message(data: VerifyRequest):

    try:

        public_key = serialization.load_pem_public_key(
            data.public_key.encode("utf-8")
        )

        if not isinstance(public_key, rsa.RSAPublicKey):
            raise ValueError("RSA public key required.")

        signature_bytes = base64.b64decode(
            data.signature,
            validate=True
        )

        message_bytes = data.message.encode("utf-8")

        public_key.verify(
            signature_bytes,
            message_bytes,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH
            ),
            hashes.SHA256()
        )

        message_hash = calculate_hash(data.message)

        save_operation(
            operation="VERIFY",
            message_hash=message_hash,
            result="VALID"
        )

        return {
            "valid": True,
            "hash": message_hash,
            "result": "VALID",
            "message": "Signature verified successfully. Message is unchanged."
        }

    except InvalidSignature:

        message_hash = calculate_hash(data.message)

        try:
            save_operation(
                operation="VERIFY",
                message_hash=message_hash,
                result="INVALID"
            )
        except Exception:
            raise HTTPException(
                status_code=500,
                detail="Verification failed and database logging failed."
            )

        return {
            "valid": False,
            "hash": message_hash,
            "result": "INVALID",
            "message": "Signature verification failed. Message may have been modified."
        }

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid public key, signature format, or database error."
        )


# Home route
@app.get("/")
def home():

    return {
        "project": "MailProof",
        "status": "Backend is running successfully"
    }
# Get operation history from PostgreSQL
@app.get("/api/history")
def get_history():

    db = SessionLocal()

    try:
        records = (
            db.query(OperationLog)
            .order_by(OperationLog.id.desc())
            .limit(100)
            .all()
        )

        return [
            {
                "id": record.id,
                "operation": record.operation,
                "message_hash": record.message_hash,
                "result": record.result,
                "algorithm": record.algorithm,
                "created_at": record.created_at.isoformat()
                if record.created_at else None
            }
            for record in records
        ]

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve operation history."
        )

    finally:
        db.close()