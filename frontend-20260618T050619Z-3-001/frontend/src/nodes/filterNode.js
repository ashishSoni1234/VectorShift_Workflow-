// filterNode.js — Filter / conditional branching node

import { useState } from 'react';
import { createNode } from './BaseNode';

const FILTER_CONFIG = {
  title: 'Filter',
  icon: '🔍',
  type: 'filter',
  badge: 'Logic',
  inputs:  [{ id: 'data',      label: 'Data In'   }],
  outputs: [
    { id: 'pass', label: 'Pass', top: 35 },
    { id: 'fail', label: 'Fail', top: 65 },
  ],
  fields: [
    { name: 'field',     label: 'Field',     type: 'text',   placeholder: 'e.g. status' },
    { name: 'operator',  label: 'Operator',  type: 'select',
      options: ['equals', 'not equals', 'contains', 'greater than', 'less than'],
      default: 'equals' },
    { name: 'value',     label: 'Value',     type: 'text',   placeholder: 'e.g. active' },
  ],
};

function useFilterState(id, data) {
  const [values, setValues] = useState({
    field:    data?.field    || '',
    operator: data?.operator || 'equals',
    value:    data?.value    || '',
  });
  const onChange = (name, val) => setValues((p) => ({ ...p, [name]: val }));
  return { values, onChange };
}

export const FilterNode = createNode(FILTER_CONFIG, useFilterState);
