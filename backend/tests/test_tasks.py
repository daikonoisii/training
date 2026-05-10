def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_create_and_list(client):
    r = client.post("/tasks", json={"title": "First", "description": "d"})
    assert r.status_code == 201
    data = r.json()
    assert data["title"] == "First"
    assert data["status"] == "TODO"

    r = client.get("/tasks")
    assert r.status_code == 200
    assert len(r.json()) == 1


def test_update_status(client):
    r = client.post("/tasks", json={"title": "T"})
    tid = r.json()["id"]
    r = client.put(f"/tasks/{tid}", json={"status": "IN_PROGRESS"})
    assert r.status_code == 200
    assert r.json()["status"] == "IN_PROGRESS"


def test_dependencies(client):
    a = client.post("/tasks", json={"title": "A"}).json()
    b = client.post(
        "/tasks", json={"title": "B", "dependency_ids": [a["id"]]}
    ).json()
    assert len(b["dependencies"]) == 1
    assert b["dependencies"][0]["id"] == a["id"]


def test_delete(client):
    tid = client.post("/tasks", json={"title": "X"}).json()["id"]
    r = client.delete(f"/tasks/{tid}")
    assert r.status_code == 204
    assert client.get(f"/tasks/{tid}").status_code == 404


def test_dates(client):
    r = client.post(
        "/tasks",
        json={
            "title": "scheduled",
            "start_date": "2026-01-01T09:00:00",
            "end_date": "2026-01-02T18:00:00",
        },
    )
    assert r.status_code == 201
    data = r.json()
    assert data["start_date"].startswith("2026-01-01")
    assert data["end_date"].startswith("2026-01-02")
