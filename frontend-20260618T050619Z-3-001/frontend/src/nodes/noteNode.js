// noteNode.js — Sticky note for pipeline documentation

import { useState, useEffect, useRef } from 'react';

// Note node is intentionally bare — no handles, just a textarea.
// Does NOT use BaseNode/createNode to show it works fine standalone too.
export const NoteNode = ({ id, data }) => {
  const [text, setText] = useState(data?.text || '📌 Add a note...');
  const taRef = useRef(null);

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
  }, [text]);

  return (
    <div
      className="base-node node-note"
      style={{
        minWidth: 180,
        background: 'rgba(245,158,11,0.07)',
        borderColor: 'rgba(245,158,11,0.25)',
      }}
    >
      <div className="node-header">
        <span className="node-icon">📌</span>
        <span className="node-title">Note</span>
        <span
          className="node-type-badge"
          style={{
            background: 'rgba(245,158,11,0.12)',
            color: 'var(--accent-orange)',
            border: '1px solid rgba(245,158,11,0.25)',
          }}
        >
          Memo
        </span>
      </div>
      <div className="node-body note-node-body">
        <div className="node-field">
          <textarea
            ref={taRef}
            className="nodrag"
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{
              minHeight: 60,
              overflowY: 'hidden',
              resize: 'none',
              lineHeight: 1.6,
            }}
          />
        </div>
      </div>
    </div>
  );
};
