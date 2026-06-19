// llmNode.js — refactored with BaseNode abstraction

import { createNode } from './BaseNode';

const LLM_CONFIG = {
  title: 'LLM',
  icon: '🤖',
  type: 'llm',
  badge: 'Model',
  inputs: [
    { id: 'system', label: 'System' },
    { id: 'prompt', label: 'Prompt' },
  ],
  outputs: [
    { id: 'response', label: 'Response' },
  ],
  fields: [
    {
      name: 'info',
      type: 'info',
      content: 'Connect a system prompt and a user prompt to generate a response using a large language model.',
    },
  ],
};

// No local state needed — static config is enough
export const LLMNode = createNode(LLM_CONFIG);
