# MailProof

### Secure Email Signing and Verification Simulator

MailProof is a full-stack cybersecurity application designed
to demonstrate digital signatures, message integrity,
signer verification, and unauthorized modification detection
using modern cryptographic algorithms.

## Project Overview

MailProof provides an interactive environment where users
can compose email messages, generate RSA key pairs, digitally
sign messages, transfer signed email packages, and verify
digital signatures using a trusted public key.

The application demonstrates the practical implementation
of asymmetric cryptography, secure hashing, and digital
signature verification.

## Key Features

- Professional and interactive security dashboard
- Separate sender and receiver panels
- RSA 2048-bit public and private key generation
- SHA-256 message hashing
- RSA-PSS digital signature generation
- Public-key signature verification
- Simulated signed email transfer
- Downloadable signed email packages in JSON format
- Signed email package import
- Unauthorized message modification detection
- Tampering simulation and message restoration
- Signed vs. unsigned email comparison
- Original and received message hash comparison
- Copy public key, hash, and digital signature
- PostgreSQL operation logging
- Operation history dashboard
- Signing and verification statistics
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
| API Documentation | Swagger UI |
| Version Control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React and Tailwind Frontend] --> B[FastAPI Backend]
    B --> C[RSA Key Generation]
    B --> D[SHA-256 Hashing]
    B --> E[RSA-PSS Digital Signing]
    B --> F[Signature Verification]
    B --> G[SQLAlchemy ORM]
    G --> H[(PostgreSQL Database)]
    H --> I[Operation History]
    I --> A
```

## System Workflow

1. Generate an RSA public and private key pair.
2. Compose an email message in the sender panel.
3. Calculate the SHA-256 message hash.
4. Generate a digital signature using RSA-PSS.
5. Create a signed email package.
6. Transfer or download the signed package.
7. Import the package into the receiver panel.
8. Provide the trusted sender public key.
9. Verify the digital signature.
10. Display the verification result.
11. Simulate message tampering and verify again.
12. Record signing and verification operations in PostgreSQL.

## Digital Signature Workflow

```mermaid
flowchart TD
    A[Original Email Message] --> B[SHA-256 Hashing]
    B --> C[RSA-PSS Signing]
    D[Sender Private Key] --> C
    C --> E[Signed Email Package]
    E --> F[Receiver Panel]
    F --> G[Signature Verification]
    H[Trusted Sender Public Key] --> G
    G --> I{Signature Valid?}
    I -->|Yes| J[VALID]
    I -->|No| K[INVALID]
```

## Signed Email Package

MailProof exports signed messages in JSON format.

The package contains:

- Package version
- Original email message
- SHA-256 message hash
- Base64-encoded digital signature
- Sender public key
- Signature algorithm

The private key is never included in the exported package.

The receiver must obtain or confirm the sender public key
through a trusted channel before relying on signer identity.

## Signed vs. Unsigned Email

| Security Property | Unsigned Email | Signed Email |
|---|---|---|
| Digital Signature | No | Yes |
| Signature-Based Integrity Verification | No | Yes |
| Signer Authentication | Not provided by a signature | Requires trusted public key |
| Tampering Detection Through Signature | No | Yes |
| Cryptographic Verification | No signature to verify | Yes |
| Message Confidentiality | Not provided | Not provided by signing |

## Project Structure

```text
MailProof/
├── backend/
│   ├── alembic/
│   │   └── versions/
│   ├── tests/
│   │   └── test_main.py
│   ├── alembic.ini
│   ├── database.py
│   ├── models.py
│   ├── main.py
│   ├── init_db.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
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

### Clone Repository

```powershell
git clone https://github.com/LaibaTaj31/MailProof.git
cd MailProof
```

### Backend Setup (Windows PowerShell)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Create a PostgreSQL database named `mailproof_db`.

Copy the environment configuration file:

```powershell
Copy-Item .env.example .env
```

Configure the `.env` file with your PostgreSQL credentials:

```env
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mailproof_db
```

For a fresh database, apply the database migration:

```powershell
.\venv\Scripts\python.exe -m alembic upgrade head
```

Start the backend server:

```powershell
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

Keep both frontend and backend servers running.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Backend health check |
| POST | /api/generate-keys | Generate RSA key pair |
| POST | /api/sign | Digitally sign an email message |
| POST | /api/verify | Verify a digital signature |
| GET | /api/history | Retrieve latest operation records |

## Database Management

PostgreSQL stores signing and verification operation records.

The operation_logs table contains:

| Field | Description |
|---|---|
| id | Unique operation identifier |
| operation | SIGN or VERIFY |
| message_hash | SHA-256 message hash |
| result | Signing or verification result |
| algorithm | Cryptographic algorithm |
| created_at | Operation timestamp |

The dashboard retrieves the latest 100 operation records
and displays signing and verification statistics.

Database schema migrations are managed using Alembic.

To check the current migration:

```powershell
.\venv\Scripts\python.exe -m alembic current
```

To check schema consistency:

```powershell
.\venv\Scripts\python.exe -m alembic check
```

## Automated Testing

Run the following command from the backend directory:

```powershell
.\venv\Scripts\python.exe -m pytest -v
```

The existing tests require a configured PostgreSQL database
and may create operation history records.

### Automated Test Cases

| Test Case | Expected Result |
|---|---|
| Backend API Response | Successful response |
| Message Signing | Signature generated |
| Original Message Verification | VALID |
| Modified Message Detection | INVALID |

### Manual Functional Testing

| Test Case | Expected Result |
|---|---|
| RSA Key Generation | Key pair generated |
| SHA-256 Hashing | 64-character hexadecimal hash |
| Signed Email Export | JSON file downloaded |
| Signed Email Import | Message loaded successfully |
| Simulated Message Transfer | Receiver panel populated |
| Original Message Verification | VALID |
| Tampered Message Verification | INVALID |
| Message Restoration | Original message restored |
| Operation History | Database records displayed |

## Frontend Production Build

Run the following command from the frontend directory:

```powershell
npm.cmd run build
```

The production build is generated in the `dist` directory.

## Security Features

- RSA 2048-bit asymmetric cryptography
- RSA-PSS digital signatures
- SHA-256 cryptographic hashing
- Message integrity verification
- Trusted public-key verification
- Unauthorized modification detection
- Environment-based database configuration
- No private key storage in PostgreSQL
- No private key included in signed email packages
- Sensitive configuration files excluded from Git

## Limitations

MailProof is an educational cybersecurity simulator rather
than a production email security platform.

Digital signatures provide message integrity and signer
authentication when the public key is trusted.

Digital signatures do not encrypt messages or guarantee
message confidentiality.

Email transfer is simulated within the application.
Actual SMTP email delivery is not currently implemented.

Private keys are generated by the local backend and held
in application memory for demonstration purposes.

The application is intended for local academic use and
does not implement production-grade authentication,
authorization, or secure key management.

## Future Enhancements

- Actual email delivery through SMTP
- Email service integration
- User authentication and authorization
- Secure key storage and management
- Additional signature algorithms
- Digital certificate integration
- Advanced security analytics
- Cloud deployment

## Academic Purpose

MailProof was developed to demonstrate the practical
application of information security, asymmetric
cryptography, digital signatures, secure hashing,
database management, and full-stack web development.

---

**MailProof — Verify Authenticity. Protect Integrity.**