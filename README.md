
# MailProof

### Secure Email Signing and Verification Simulator

MailProof is a web-based cybersecurity application designed
to demonstrate digital signatures, message integrity, and
cryptographic verification using modern security algorithms.

## Project Overview

MailProof allows users to digitally sign email messages,
verify digital signatures, and detect unauthorized
modifications. It demonstrates the practical implementation
of asymmetric cryptography and secure hashing techniques.

## Key Features

- Interactive and user-friendly dashboard
- RSA 2048-bit public and private key generation
- SHA-256 message hashing
- RSA-PSS digital signature generation
- Digital signature verification
- Modified message and tampering detection
- PostgreSQL operation logging
- Database migration management
- Automated API testing

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS, Tailwind CSS |
| Backend | Python, FastAPI |
| Cryptography | PyCA Cryptography, hashlib |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Testing | Pytest, HTTPX |
| Version Control | Git and GitHub |

## System Workflow

1. Generate an RSA public and private key pair.
2. Compose an email message.
3. Calculate the SHA-256 message hash.
4. Generate a digital signature using RSA-PSS.
5. Verify the signature using the public key.
6. Detect whether the message has been modified.
7. Record signing and verification operations in PostgreSQL.

## Project Structure

```text
MailProof/
├── backend/
│   ├── alembic/
│   ├── tests/
│   ├── database.py
│   ├── models.py
│   ├── main.py
│   ├── init_db.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL
- Git

### Backend Setup (Windows PowerShell)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Create a PostgreSQL database named `mailproof_db`.

Copy `.env.example` to `.env` and configure your own
database credentials.

```powershell
.\venv\Scripts\python.exe init_db.py
.\venv\Scripts\python.exe -m alembic upgrade head
.\venv\Scripts\python.exe -m uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### Frontend Setup

Open a separate terminal from the project root.

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Frontend URL: http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API health check |
| POST | /api/generate-keys | Generate RSA keys |
| POST | /api/sign | Sign an email message |
| POST | /api/verify | Verify a digital signature |

## Automated Testing

Run the following command from the backend directory:

```powershell
.\venv\Scripts\python.exe -m pytest -v
```

### Test Results

| Test Case | Result |
|---|---|
| API Response | Passed |
| Message Signing | Passed |
| Original Message Verification | Passed |
| Modified Message Detection | Passed |

## Security Features

- RSA-PSS digital signatures
- SHA-256 cryptographic hashing
- Message integrity verification
- Environment-based database configuration
- No private key storage in the database
- Sensitive configuration files excluded from Git

## Limitations

MailProof is an educational simulator rather than a
production email security platform. Digital signatures
provide message integrity and signer authentication when
the public key is trusted. They do not encrypt the email
message or guarantee confidentiality.

## Future Enhancements

- Email service integration
- User authentication
- Secure key management
- Downloadable signed messages
- Advanced operation history
- Additional signature algorithms

## Academic Purpose

This project was developed to demonstrate the practical
application of information security, digital signatures,
cryptographic algorithms, and full-stack development.

---

**MailProof — Verify Authenticity. Protect Integrity.**
