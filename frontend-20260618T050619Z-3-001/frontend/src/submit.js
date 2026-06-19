// submit.js — Part 4: Backend integration + custom result modal

import { useState } from 'react';
import { useStore } from './store';
import { shallow }  from 'zustand/shallow';

const selector = (state) => ({ nodes: state.nodes, edges: state.edges });

/* ──────────────────────────────────────────────────────────────
   ResultModal — displays num_nodes, num_edges, is_dag
────────────────────────────────────────────────────────────── */
const ResultModal = ({ result, onClose }) => {
  if (!result) return null;

  const { num_nodes, num_edges, is_dag } = result;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-icon">📊</div>
          <div>
            <div className="modal-title">Pipeline Analysis</div>
            <div className="modal-subtitle">Results from your pipeline structure</div>
          </div>
        </div>

        {/* Stats */}
        <div className="modal-stats">
          <div className="stat-card">
            <div className="stat-value">{num_nodes}</div>
            <div className="stat-label">Nodes</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{num_edges}</div>
            <div className="stat-label">Edges</div>
          </div>
        </div>

        {/* DAG status */}
        <div className="dag-card" style={{
          border: `1px solid ${is_dag ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
        }}>
          <div className={`dag-indicator ${is_dag ? 'valid' : 'invalid'}`} />
          <div className="dag-text">
            {is_dag ? (
              <>
                Your pipeline is a <strong>valid DAG</strong> — no cycles detected.
                It can be executed in topological order. ✅
              </>
            ) : (
              <>
                Your pipeline is <strong>NOT a DAG</strong> — a cycle was detected.
                Please remove circular connections. ⚠️
              </>
            )}
          </div>
        </div>

        {/* Close */}
        <button className="modal-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────
   SubmitButton
────────────────────────────────────────────────────────────── */
export const SubmitButton = () => {
  const { nodes, edges }    = useStore(selector, shallow);
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8000/pipelines/parse', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ nodes, edges }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="submit-bar">
        {error && (
          <span style={{
            fontSize: 12,
            color: 'var(--accent-red)',
            marginRight: 16,
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.2)',
            padding: '6px 12px',
            borderRadius: 8,
          }}>
            ⚠️ {error}
          </span>
        )}

        <button
          id="submit-pipeline-btn"
          className={`submit-btn${loading ? ' loading' : ''}`}
          onClick={handleSubmit}
          disabled={loading}
        >
          <span>{loading ? '⏳ Analyzing...' : '🚀 Submit Pipeline'}</span>
        </button>
      </div>

      {/* Result modal */}
      <ResultModal result={result} onClose={() => setResult(null)} />
    </>
  );
};
