// textNode.js — Part 3: auto-resize + dynamic {{variable}} handles

import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { BaseNode, distributePositions } from './BaseNode';

// Regex: match {{varName}} where varName is a valid JS identifier
const VAR_REGEX = /{{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*}}/g;

/** Extract unique variable names from text */
function extractVariables(text) {
  const vars = new Set();
  let match;
  VAR_REGEX.lastIndex = 0;
  while ((match = VAR_REGEX.exec(text)) !== null) {
    vars.add(match[1]);
  }
  return Array.from(vars);
}

// Memoize canvas context outside the function to avoid re-creating on every keystroke
let measureCanvasCtx = null;

function getCanvasContext() {
  if (!measureCanvasCtx) {
    try {
      measureCanvasCtx = document.createElement('canvas').getContext('2d');
      measureCanvasCtx.font = '12px Inter, sans-serif';
    } catch {
      // Fallback if canvas is unavailable
    }
  }
  return measureCanvasCtx;
}

/**
 * Approximate width needed to display a single line of text.
 * Uses canvas measureText for better accuracy than fixed-multiplier heuristics.
 */
function measureTextWidth(singleLine) {
  const ctx = getCanvasContext();
  if (ctx) {
    return Math.max(220, Math.min(600, ctx.measureText(singleLine).width + 80));
  }
  // Fallback
  return Math.max(220, Math.min(600, singleLine.length * 7.5 + 80));
}

export const TextNode = ({ id, data }) => {
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const [variables, setVariables]   = useState([]);
  const [nodeSize,  setNodeSize]    = useState({ width: 220, height: 'auto' });
  const textareaRef = useRef(null);

  // ── Extract variables whenever text changes ────────────────────
  useEffect(() => {
    setVariables(extractVariables(currText));
  }, [currText]);

  // ── Auto-resize textarea + node ───────────────────────────────
  const resize = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;

    // Reset height so scrollHeight gives the natural height
    ta.style.height = 'auto';
    const contentH = ta.scrollHeight;
    ta.style.height = contentH + 'px';

    // Node width: based on the longest line (not total text)
    const lines = currText.split('\n');
    const longestLine = lines.reduce((a, b) => (a.length > b.length ? a : b), '');
    const newWidth = measureTextWidth(longestLine || ' ');

    setNodeSize({ width: newWidth });
  }, [currText]);

  useLayoutEffect(() => {
    resize();
  }, [currText, resize]);

  const handleTextChange = (e) => {
    setCurrText(e.target.value);
  };

  // ── Distribute variable handles evenly on left side ───────────
  const varPositions = distributePositions(variables.length);

  const config = {
    title: 'Text',
    icon: '📝',
    type: 'text',
    badge: variables.length > 0 ? `${variables.length} var${variables.length > 1 ? 's' : ''}` : null,
    width: nodeSize.width,
    inputs: variables.map((varName, i) => ({
      id: `${id}-${varName}`,
      label: varName,
      top: varPositions[i],
    })),
    outputs: [{ id: `${id}-output`, label: 'Output', top: 50 }],
    fields: [],
  };

  const extraContent = (
    <>
      {/* ── Variable handle labels ── */}
      {variables.map((varName, i) => (
        <span
          key={`lbl-${varName}`}
          style={{
            position: 'absolute',
            left: 10,
            top: `${varPositions[i]}%`,
            transform: 'translateY(-50%)',
            fontSize: 9,
            fontWeight: 600,
            color: 'var(--text-muted)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          {varName}
        </span>
      ))}

      <div className="node-field">
        <label>Content</label>
        <textarea
          ref={textareaRef}
          className="nodrag"
          value={currText}
          onChange={handleTextChange}
          placeholder="Enter text... use {{variable}} for inputs"
          style={{
            minHeight: 56,
            overflowY: 'hidden',
            resize: 'none',
            lineHeight: 1.6,
            // leave left padding for handle labels when variables exist
            paddingLeft: variables.length > 0 ? 52 : 10,
            width: '100%',
            background: '#ffffff',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            color: 'var(--text-primary)',
            fontFamily: 'Inter, sans-serif',
            fontSize: '13px',
            paddingTop: '8px',
            paddingRight: '12px',
            paddingBottom: '8px',
            outline: 'none',
            transition: 'var(--transition)',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)',
          }}
        />
      </div>

      {/* Variable list hint */}
      {variables.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 4,
            marginTop: 2,
          }}
        >
          {variables.map((v) => (
            <span
              key={v}
              style={{
                fontSize: 10,
                padding: '2px 7px',
                borderRadius: 4,
                background: 'rgba(236,72,153,0.12)',
                border: '1px solid rgba(236,72,153,0.25)',
                color: 'var(--accent-pink)',
                fontWeight: 600,
              }}
            >
              {'{{'}{v}{'}}'}
            </span>
          ))}
        </div>
      )}
    </>
  );

  return (
    <BaseNode
      config={config}
      style={{ minWidth: 220 }}
      extraContent={extraContent}
    />
  );
};

