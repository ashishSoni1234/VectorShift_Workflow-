# VectorShift Frontend Technical Assessment

This repository contains my submission for the VectorShift Frontend Technical Assessment. It features a full-stack node-based visual pipeline builder utilizing **React Flow** on the frontend and **FastAPI** on the backend.

## 🎯 Assessment Goals & Implementation

The goal of this assignment was to build and enhance a visual pipeline editor. I have completed all four parts of the assessment:

### 1. Node Abstraction
- Created a highly scalable and reusable `BaseNode.js` abstraction wrapped in a factory pattern (`createNode`).
- Makes creating new nodes effortless by passing a simple configuration object (defining inputs, outputs, fields, icons, etc.).
- Dynamically and evenly distributes connection handles using mathematical precision.
- Included **11 total nodes** to demonstrate the flexibility of the abstraction (e.g., LLM Node, Filter Node, API Node, Note Node).

### 2. Styling & UI/UX
- Completely revamped the UI using modern CSS variables and flexbox/grid layouts.
- Replaced the default look with a clean, light-themed canvas.
- Added smooth micro-animations (hover effects, active states) and consistent rounded components.
- Built a beautiful Result Modal to display backend execution data cleanly.

### 3. Text Node Logic (Dynamic & Responsive)
- **Auto-Resizing:** The Text node dynamically adjusts its width and height as you type. Used `useLayoutEffect` to avoid visual flickering and cached the HTML5 Canvas context for high-performance width calculations.
- **Dynamic Variables:** Extracts `{{variable_names}}` dynamically using Regex and automatically generates target handles on the left side of the node. Uses a `Set` to deduplicate so `{{var}} {{var}}` safely creates only one handle.

### 4. Backend Integration & DAG Validation
- Connected the "Submit Pipeline" button to a Python/FastAPI backend.
- Corrected REST semantics: Migrated the `/pipelines/parse` endpoint from a `GET` request with a body to a proper `POST` request.
- **Cycle Detection:** Built an optimized **Iterative Depth-First Search (DFS)** algorithm with a 3-color marking system (White/Gray/Black) to efficiently determine if the graph is a Directed Acyclic Graph (DAG) without hitting Python's recursion limits.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** (v16+)
- **Python** (3.8+)

### Frontend Setup
```bash
cd frontend-20260618T050619Z-3-001/frontend
npm install
npm start
```
The React app will launch at `http://localhost:3000`.

### Backend Setup
```bash
cd backend-20260618T050724Z-3-001/backend
pip install -r requirements.txt
uvicorn main:app --reload
```
The FastAPI server will launch at `http://localhost:8000`.

---
*Built with ❤️ for the VectorShift engineering team.*
