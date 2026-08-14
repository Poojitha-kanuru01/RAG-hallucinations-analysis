from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "status" in response.json()


def test_question_request_contract():
    response = client.post("/questions/ask", json={"question": "What are the skills mentioned in the resume?"})
    assert response.status_code in {200, 400, 403, 502, 503}
    payload = response.json()
    assert "question" in payload or "detail" in payload


def test_hallucination_analysis_contract():
    response = client.post(
        "/analysis/hallucination",
        json={
            "question": "What are the skills mentioned in the resume?",
            "answer": "The candidate knows Java and Python.",
            "sources": [{
                "document_id": "doc-1",
                "document_name": "resume.docx",
                "chunk_index": 0,
                "score": 0.95,
                "text": "Programming Languages: Python (Basic), Java, OOPs"
            }]
        },
    )
    assert response.status_code in {200, 400, 503}
    payload = response.json()
    assert "hallucination_score" in payload or "detail" in payload
