// mergeNode.js — Combines two inputs into a single output

import { useState } from 'react';
import { createNode } from './BaseNode';

const MERGE_CONFIG = {
  title: 'Merge',
  icon: '🔀',
  type: 'merge',
  badge: 'Join',
  inputs: [
    { id: 'a', label: 'Input A', top: 35 },
    { id: 'b', label: 'Input B', top: 65 },
  ],
  outputs: [{ id: 'merged', label: 'Merged' }],
  fields: [
    { name: 'strategy', label: 'Merge Strategy', type: 'select',
      options: ['Concat', 'JSON Merge', 'Override', 'Sum'], default: 'Concat' },
    { name: 'separator', label: 'Separator (Concat)', type: 'text',
      placeholder: '\\n', default: ' ' },
  ],
};

function useMergeState(id, data) {
  const [values, setValues] = useState({
    strategy:  data?.strategy  || 'Concat',
    separator: data?.separator || ' ',
  });
  const onChange = (name, val) => setValues((p) => ({ ...p, [name]: val }));
  return { values, onChange };
}

export const MergeNode = createNode(MERGE_CONFIG, useMergeState);
