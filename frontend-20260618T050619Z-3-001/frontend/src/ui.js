// ui.js — Pipeline canvas with all node types registered

import { useState, useRef, useCallback } from 'react';
import ReactFlow, { Controls, Background, MiniMap } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';

import {
  InputNode, OutputNode, LLMNode, TextNode,
  FilterNode, ApiNode, TransformNode, MergeNode, NoteNode,
} from './nodes';

import 'reactflow/dist/style.css';

const gridSize = 20;
const proOptions = { hideAttribution: true };

const nodeTypes = {
  customInput:  InputNode,
  llm:          LLMNode,
  customOutput: OutputNode,
  text:         TextNode,
  filter:       FilterNode,
  api:          ApiNode,
  transform:    TransformNode,
  merge:        MergeNode,
  note:         NoteNode,
};

const selector = (state) => ({
  nodes:         state.nodes,
  edges:         state.edges,
  getNodeID:     state.getNodeID,
  addNode:       state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect:     state.onConnect,
});

export const PipelineUI = () => {
  const reactFlowWrapper   = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const {
    nodes, edges, getNodeID, addNode,
    onNodesChange, onEdgesChange, onConnect,
  } = useStore(selector, shallow);

  const getInitNodeData = (nodeID, type) => ({ id: nodeID, nodeType: type });

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      if (!reactFlowInstance) return;

      const appData = event?.dataTransfer?.getData('application/reactflow');
      if (!appData) return;

      const { nodeType: type } = JSON.parse(appData);
      if (!type) return;

      // screenToFlowPosition is the v11-compatible method
      // Falls back to project() for older versions
      let position;
      if (reactFlowInstance.screenToFlowPosition) {
        position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
      } else {
        const bounds = reactFlowWrapper.current.getBoundingClientRect();
        position = reactFlowInstance.project({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        });
      }

      const nodeID = getNodeID(type);
      addNode({ id: nodeID, type, position, data: getInitNodeData(nodeID, type) });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reactFlowInstance, addNode, getNodeID]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div
      className="react-flow-wrapper"
      ref={reactFlowWrapper}
      style={{ width: '100%', height: '100%', flex: 1 }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        snapGrid={[gridSize, gridSize]}
        connectionLineType="smoothstep"
      >
        <Background color="#9ca3af" gap={gridSize} variant="dots" size={1.5} />
        <Controls />
        <MiniMap
          nodeColor={(n) => {
            const map = {
              customInput: '#06b6d4', customOutput: '#10b981',
              llm: '#7c3aed', text: '#ec4899', filter: '#f59e0b',
              api: '#3b82f6', transform: '#a855f7', merge: '#06b6d4',
              note: '#f59e0b',
            };
            return map[n.type] || '#444';
          }}
          maskColor="rgba(249, 250, 251, 0.7)"
        />
      </ReactFlow>
    </div>
  );
};
