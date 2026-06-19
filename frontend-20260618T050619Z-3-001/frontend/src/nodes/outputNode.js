// outputNode.js — refactored with BaseNode abstraction

import { useState } from 'react';
import { createNode } from './BaseNode';

const OUTPUT_CONFIG = {
  title: 'Output',
  icon: '⬆️',
  type: 'output',
  badge: 'Sink',
  inputs: [{ id: 'value', label: 'Value' }],
  outputs: [],
  fields: [
    { name: 'outputName', label: 'Name', type: 'text',   placeholder: 'output_1' },
    { name: 'outputType', label: 'Type', type: 'select', options: ['Text', 'Image'], default: 'Text' },
  ],
};

function useOutputState(id, data) {
  const [values, setValues] = useState({
    outputName: data?.outputName || id.replace('customOutput-', 'output_'),
    outputType: data?.outputType || 'Text',
  });

  const onChange = (fieldName, value) =>
    setValues((prev) => ({ ...prev, [fieldName]: value }));

  return { values, onChange };
}

export const OutputNode = createNode(OUTPUT_CONFIG, useOutputState);
