// apiNode.js — HTTP API call node

import { useState } from 'react';
import { createNode } from './BaseNode';

const API_CONFIG = {
  title: 'API Call',
  icon: '🌐',
  type: 'api',
  badge: 'HTTP',
  inputs:  [{ id: 'body',     label: 'Body'     }],
  outputs: [
    { id: 'response', label: 'Response', top: 40 },
    { id: 'error',    label: 'Error',    top: 60 },
  ],
  fields: [
    { name: 'url',     label: 'Endpoint URL', type: 'text',   placeholder: 'https://api.example.com/v1' },
    { name: 'method',  label: 'Method',       type: 'select',
      options: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], default: 'GET' },
    { name: 'headers', label: 'Auth Header',  type: 'text',   placeholder: 'Bearer <token>' },
  ],
};

function useApiState(id, data) {
  const [values, setValues] = useState({
    url:     data?.url     || '',
    method:  data?.method  || 'GET',
    headers: data?.headers || '',
  });
  const onChange = (name, val) => setValues((p) => ({ ...p, [name]: val }));
  return { values, onChange };
}

export const ApiNode = createNode(API_CONFIG, useApiState);
