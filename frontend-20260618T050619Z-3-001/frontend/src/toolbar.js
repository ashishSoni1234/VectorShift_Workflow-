// toolbar.js — Toolbar with draggable nodes

import { DraggableNode } from './draggableNode';

const NODE_DEFS = [
  { type: 'customInput',  label: 'Input',     icon: '⬇️' },
  { type: 'customOutput', label: 'Output',    icon: '⬆️' },
  { type: 'llm',          label: 'LLM',       icon: '🤖' },
  { type: 'text',         label: 'Text',      icon: '📝' },
  { type: 'filter',       label: 'Filter',    icon: '🔍' },
  { type: 'api',          label: 'API Call',  icon: '🌐' },
  { type: 'transform',    label: 'Transform', icon: '⚡' },
  { type: 'merge',        label: 'Merge',     icon: '🔀' },
  { type: 'note',         label: 'Note',      icon: '📌' },
];

export const PipelineToolbar = () => {
  return (
    <div className="pipeline-header">
      {/* Nodes Bar */}
      <div className="pipeline-tools-bar" style={{ justifyContent: 'center' }}>
        {NODE_DEFS.map(({ type, label, icon }) => (
          <DraggableNode key={type} type={type} label={label} icon={icon} />
        ))}
      </div>
    </div>
  );
};
