// inputNode.js — refactored with BaseNode abstraction

import { useState } from 'react';
import { createNode } from './BaseNode';

const INPUT_CONFIG = {
  title: 'Input',
  icon: '⬇️',
  type: 'input',
  badge: 'Source',
  inputs: [],
  outputs: [{ id: 'value', label: 'Value' }],
  fields: [
    { name: 'inputName', label: 'Name',  type: 'text',   placeholder: 'input_1' },
    { name: 'inputType', label: 'Type',  type: 'select', options: ['Text', 'File'], default: 'Text' },
  ],
};

function useInputState(id, data) {
  const [values, setValues] = useState({
    inputName: data?.inputName || id.replace('customInput-', 'input_'),
    inputType: data?.inputType || 'Text',
  });

  const onChange = (fieldName, value) =>
    setValues((prev) => ({ ...prev, [fieldName]: value }));

  return { values, onChange };
}

export const InputNode = createNode(INPUT_CONFIG, useInputState);
