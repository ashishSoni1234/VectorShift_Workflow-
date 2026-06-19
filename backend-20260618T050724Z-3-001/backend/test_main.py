# test_main.py — Backend tests for the /pipelines/parse endpoint
# Run with: pytest test_main.py -v

from fastapi.testclient import TestClient
from main import app, is_dag as check_dag

client = TestClient(app)


# ─── Helpers ──────────────────────────────────────────────────────────────────

def make_nodes(*ids):
    return [{"id": i} for i in ids]

def make_edges(*pairs):
    return [{"source": s, "target": t} for s, t in pairs]


# ─── Unit tests for is_dag() directly ────────────────────────────────────────

class TestIsDagFunction:
    def test_empty_graph_is_dag(self):
        assert check_dag([], []) is True

    def test_single_node_no_edges_is_dag(self):
        assert check_dag(make_nodes("a"), []) is True

    def test_simple_linear_chain_is_dag(self):
        # a → b → c
        assert check_dag(
            make_nodes("a", "b", "c"),
            make_edges(("a", "b"), ("b", "c")),
        ) is True

    def test_simple_cycle_is_not_dag(self):
        # a → b → a  (back-edge = cycle)
        assert check_dag(
            make_nodes("a", "b"),
            make_edges(("a", "b"), ("b", "a")),
        ) is False

    def test_self_loop_is_not_dag(self):
        # a → a
        assert check_dag(make_nodes("a"), make_edges(("a", "a"))) is False

    def test_diamond_is_dag(self):
        # a → b, a → c, b → d, c → d  (diamond — valid DAG)
        assert check_dag(
            make_nodes("a", "b", "c", "d"),
            make_edges(("a", "b"), ("a", "c"), ("b", "d"), ("c", "d")),
        ) is True

    def test_disconnected_graph_is_dag(self):
        # Two independent chains: a→b  and  c→d
        assert check_dag(
            make_nodes("a", "b", "c", "d"),
            make_edges(("a", "b"), ("c", "d")),
        ) is True

    def test_longer_cycle_is_not_dag(self):
        # a → b → c → a  (3-node cycle)
        assert check_dag(
            make_nodes("a", "b", "c"),
            make_edges(("a", "b"), ("b", "c"), ("c", "a")),
        ) is False

    def test_edges_referencing_unknown_nodes_are_ignored(self):
        # Edge target not in nodes list — should not crash or produce false positive
        assert check_dag(
            make_nodes("a"),
            [{"source": "a", "target": "UNKNOWN"}],
        ) is True


# ─── Integration tests for POST /pipelines/parse ─────────────────────────────

class TestParsePipelineEndpoint:
    def test_health_check(self):
        r = client.get("/")
        assert r.status_code == 200
        assert r.json() == {"Ping": "Pong"}

    def test_empty_pipeline(self):
        r = client.post("/pipelines/parse", json={"nodes": [], "edges": []})
        assert r.status_code == 200
        assert r.json() == {"num_nodes": 0, "num_edges": 0, "is_dag": True}

    def test_valid_dag_pipeline(self):
        r = client.post("/pipelines/parse", json={
            "nodes": [{"id": "input-1"}, {"id": "llm-1"}, {"id": "output-1"}],
            "edges": [
                {"source": "input-1", "target": "llm-1"},
                {"source": "llm-1",   "target": "output-1"},
            ],
        })
        assert r.status_code == 200
        data = r.json()
        assert data["num_nodes"] == 3
        assert data["num_edges"] == 2
        assert data["is_dag"] is True

    def test_cyclic_pipeline(self):
        r = client.post("/pipelines/parse", json={
            "nodes": [{"id": "a"}, {"id": "b"}],
            "edges": [
                {"source": "a", "target": "b"},
                {"source": "b", "target": "a"},
            ],
        })
        assert r.status_code == 200
        data = r.json()
        assert data["num_nodes"] == 2
        assert data["num_edges"] == 2
        assert data["is_dag"] is False

    def test_response_contains_all_required_fields(self):
        r = client.post("/pipelines/parse", json={"nodes": [], "edges": []})
        data = r.json()
        assert "num_nodes" in data
        assert "num_edges" in data
        assert "is_dag"    in data

    def test_missing_body_returns_422(self):
        """No body → FastAPI Pydantic validation error, not a 500."""
        r = client.post("/pipelines/parse")
        assert r.status_code == 422
