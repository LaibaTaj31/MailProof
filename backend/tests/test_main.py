
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_generate_keys():

    response = client.get("/")

    assert response.status_code == 200


def test_sign_message():

    keys_response = client.post("/api/generate-keys")

    assert keys_response.status_code == 200

    keys = keys_response.json()

    response = client.post(
        "/api/sign",
        json={
            "message": "Hello MailProof",
            "private_key": keys["private_key"]
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "Signed Successfully"
    assert data["hash"] is not None
    assert data["signature"] is not None


def test_verify_message():

    keys_response = client.post("/api/generate-keys")
    keys = keys_response.json()

    message = "Hello MailProof"

    sign_response = client.post(
        "/api/sign",
        json={
            "message": message,
            "private_key": keys["private_key"]
        }
    )

    signed_data = sign_response.json()

    response = client.post(
        "/api/verify",
        json={
            "message": message,
            "signature": signed_data["signature"],
            "public_key": keys["public_key"]
        }
    )

    assert response.status_code == 200
    assert response.json()["valid"] is True


def test_modified_message():

    keys_response = client.post("/api/generate-keys")
    keys = keys_response.json()

    message = "Hello MailProof"

    sign_response = client.post(
        "/api/sign",
        json={
            "message": message,
            "private_key": keys["private_key"]
        }
    )

    signed_data = sign_response.json()

    response = client.post(
        "/api/verify",
        json={
            "message": "Modified MailProof",
            "signature": signed_data["signature"],
            "public_key": keys["public_key"]
        }
    )

    assert response.status_code == 200
    assert response.json()["valid"] is False
