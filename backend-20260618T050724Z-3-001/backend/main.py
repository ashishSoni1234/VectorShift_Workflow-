from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Any, Dict

app = FastAPI(title="VectorShift Pipeline API")

# ── CORS ── allow the React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request / Response models ────────────────────────────────────

class PipelineRequest(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]

class PipelineResponse(BaseModel):
    num_nodes: int
    num_edges: int
    is_dag:    bool


# ─── DAG detection ───────────────────────────────────────────────

def is_dag(nodes: List[Dict], edges: List[Dict]) -> bool:
    """
    Returns True if the directed graph formed by `nodes` and `edges`
    is a Directed Acyclic Graph (DAG), i.e. contains no cycles.

    Uses iterative DFS with a three-color mark:
      WHITE (0) = unvisited
      GRAY  (1) = in current DFS stack (cycle if we re-visit)
      BLACK (2) = fully processed
    """
    # Build adjacency list keyed by node id
    node_ids = {n["id"] for n in nodes}
    adj: Dict[str, List[str]] = {nid: [] for nid in node_ids}

    for edge in edges:
        src = edge.get("source")
        tgt = edge.get("target")
        if src in adj and tgt in node_ids:
            adj[src].append(tgt)

    WHITE, GRAY, BLACK = 0, 1, 2
    color = {nid: WHITE for nid in node_ids}

    for start in node_ids:
        if color[start] != WHITE:
            continue
        # Iterative DFS
        stack = [(start, False)]
        while stack:
            node, returning = stack.pop()
            if returning:
                color[node] = BLACK
                continue
            if color[node] == GRAY:
                return False  # back-edge → cycle
            if color[node] == BLACK:
                continue
            color[node] = GRAY
            stack.append((node, True))  # schedule post-visit
            for neighbour in adj[node]:
                if color[neighbour] == GRAY:
                    return False
                if color[neighbour] == WHITE:
                    stack.append((neighbour, False))

    return True


# ─── Routes ──────────────────────────────────────────────────────

@app.get("/")
def read_root():
    return {"Ping": "Pong"}


@app.post("/pipelines/parse", response_model=PipelineResponse)
def parse_pipeline(pipeline: PipelineRequest):
    """
    Accepts a pipeline (nodes + edges) and returns:
      - num_nodes : total number of nodes
      - num_edges : total number of edges
      - is_dag    : whether the pipeline forms a Directed Acyclic Graph

    NOTE: The starter code used @app.get with Form(...), which is semantically
    incorrect — GET requests must not carry a request body per RFC 7231.
    Corrected to @app.post with a JSON body (PipelineRequest Pydantic model).
    """
    num_nodes = len(pipeline.nodes)
    num_edges = len(pipeline.edges)
    dag       = is_dag(pipeline.nodes, pipeline.edges)

    return PipelineResponse(
        num_nodes=num_nodes,
        num_edges=num_edges,
        is_dag=dag,
    )
