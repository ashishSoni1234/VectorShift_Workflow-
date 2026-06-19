// transformNode.js — Data transformation / code node

import { useState } from 'react';
import { createNode } from './BaseNode';

const TRANSFORM_CONFIG = {
  title: 'Transform',
  icon: '⚡',
  type: 'transform',
  badge: 'Code',
  inputs:  [{ id: 'input', label: 'Input' }],
  outputs: [{ id: 'output', label: 'Output' }],
  fields: [
    { name: 'language', label: 'Language', type: 'select',
      options: ['JavaScript', 'Python', 'JSONPath', 'Regex'], default: 'JavaScript' },
    { name: 'code', label: 'Expression / Code', type: 'textarea',
      placeholder: '// input → data\nreturn data.map(x => x * 2)', rows: 4 },
  ],
};

function useTransformState(id, data) {
  const [values, setValues] = useState({
    language: data?.language || 'JavaScript',
    code:     data?.code     || '',
  });
  const onChange = (name, val) => setValues((p) => ({ ...p, [name]: val }));
  return { values, onChange };
}

export const TransformNode = createNode(TRANSFORM_CONFIG, useTransformState);
