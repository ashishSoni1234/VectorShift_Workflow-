// nodes/BaseNode.js
// ─────────────────────────────────────────────────────────────────
// Generic node wrapper. Pass a config object to define the node's
// title, icon, handles, fields, and color accent class.
//
// Config shape:
// {
//   title:   string           – displayed in the header
//   icon:    string           – emoji or text icon
//   type:    string           – CSS class suffix (e.g. "llm", "input")
//   badge:   string           – optional small label in header
//   inputs:  [{ id, label, style? }]
//   outputs: [{ id, label, style? }]
//   fields:  [FieldDef]       – see renderField() for shapes
//   width:   number           – optional fixed width (px)
//   extraContent: ReactNode   – optional custom body content
// }
// ─────────────────────────────────────────────────────────────────

import { Handle, Position } from 'reactflow';

/**
 * Distributes n handles evenly along the node height.
 * Returns an array of top% positions.
 */
export function distributePositions(count) {
  if (count === 0) return [];
  if (count === 1) return [50];
  return Array.from({ length: count }, (_, i) =>
    Math.round(((i + 1) / (count + 1)) * 100)
  );
}

/**
 * Renders a single form field based on its type.
 * Supported types: 'text' | 'select' | 'textarea'
 */
function renderField(field, values, onChange) {
  const value = values[field.name] ?? field.default ?? '';

  const handleChange = (e) => onChange(field.name, e.target.value);

  switch (field.type) {
    case 'select':
      return (
        <div key={field.name} className="node-field">
          {field.label && <label>{field.label}</label>}
          <select className="nodrag" value={value} onChange={handleChange}>
            {field.options.map((opt) =>
              typeof opt === 'string' ? (
                <option key={opt} value={opt}>{opt}</option>
              ) : (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              )
            )}
          </select>
        </div>
      );

    case 'textarea':
      return (
        <div key={field.name} className="node-field">
          {field.label && <label>{field.label}</label>}
          <textarea
            className="nodrag"
            value={value}
            onChange={handleChange}
            placeholder={field.placeholder || ''}
            rows={field.rows || 3}
          />
        </div>
      );

    case 'info':
      return (
        <div key={field.name} className="node-info-row">
          {field.content}
        </div>
      );

    default: // 'text'
      return (
        <div key={field.name} className="node-field">
          {field.label && <label>{field.label}</label>}
          <input
            className="nodrag"
            type="text"
            value={value}
            onChange={handleChange}
            placeholder={field.placeholder || ''}
          />
        </div>
      );
  }
}

/**
 * BaseNode — the core abstraction component.
 *
 * @param {object} props.config  – node configuration (see above)
 * @param {object} props.values  – current field values (controlled)
 * @param {Function} props.onChange – (fieldName, value) => void
 * @param {ReactNode} props.extraContent – optional custom children
 * @param {object} props.style   – optional inline style overrides
 */
export const BaseNode = ({
  config,
  values = {},
  onChange = () => {},
  extraContent,
  style = {},
}) => {
  const {
    title,
    icon,
    type,
    badge,
    inputs = [],
    outputs = [],
    fields = [],
    width,
  } = config;

  const inputPositions  = distributePositions(inputs.length);
  const outputPositions = distributePositions(outputs.length);

  const nodeStyle = {
    width: width || undefined,
    ...style,
  };

  return (
    <div className={`base-node node-${type}`} style={nodeStyle}>
      {/* ── Input Handles ── */}
      {inputs.map((handle, i) => (
        <Handle
          key={handle.id}
          type="target"
          position={Position.Left}
          id={handle.id}
          style={{ top: `${handle.top ?? inputPositions[i]}%`, ...(handle.style || {}) }}
          title={handle.label || ''}
        />
      ))}

      {/* ── Header ── */}
      <div className="node-header">
        {icon && <span className="node-icon">{icon}</span>}
        <span className="node-title">{title}</span>
        {badge && (
          <span
            className="node-type-badge"
            style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}
          >
            {badge}
          </span>
        )}
      </div>

      {/* ── Body ── */}
      <div className="node-body">
        {fields.map((field) => renderField(field, values, onChange))}
        {extraContent}
      </div>

      {/* ── Output Handles ── */}
      {outputs.map((handle, i) => (
        <Handle
          key={handle.id}
          type="source"
          position={Position.Right}
          id={handle.id}
          style={{ top: `${handle.top ?? outputPositions[i]}%`, ...(handle.style || {}) }}
          title={handle.label || ''}
        />
      ))}
    </div>
  );
};

// Default no-op hook used when no useNodeState is provided.
// This ensures hooks are always called unconditionally (Rules of Hooks).
function useDefaultState() {
  return {};
}

/**
 * createNode — factory that returns a React component wired to BaseNode.
 *
 * @param {Function|object} configOrFn  – static config object, OR a
 *   function that receives (id, data) and returns a config object.
 *   Use a function when handles or fields depend on runtime data.
 *
 * @param {Function} [useNodeState]  – optional hook
 *   (id, data) => { values, onChange, extraContent, style }
 *   Provide this when the node needs local state or side-effects.
 */
export function createNode(configOrFn, useNodeState) {
  // Resolve the hook to call ONCE per factory (stable reference).
  // Using a no-op hook when none is provided satisfies Rules of Hooks.
  const resolvedHook = useNodeState || useDefaultState;

  return function FactoryNode({ id, data }) {
    // Resolve config — may be static or dynamic
    const config =
      typeof configOrFn === 'function' ? configOrFn(id, data) : configOrFn;

    // Always call the hook unconditionally (Rules of Hooks compliant)
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const state = resolvedHook(id, data);

    return (
      <BaseNode
        config={config}
        values={state.values || {}}
        onChange={state.onChange || (() => {})}
        extraContent={state.extraContent}
        style={state.style}
      />
    );
  };
}
