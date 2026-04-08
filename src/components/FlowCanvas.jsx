// ========== Imports ==========
import { memo } from "react";
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

// ========== Node Styling Map ==========
const cardClassByType = {
  start: "node-card node-start",
  message: "node-card node-message",
  decision: "node-card node-decision",
};

// ========== Shared Node Card ==========
const NodeCard = ({ id, type, data }) => {
  return (
    <div className={cardClassByType[type] ?? "node-card"}>
      <Handle type="target" position={Position.Left} />
      <div className="node-header">{data.label || type}</div>
      <p className="node-text">{data.text || "No content"}</p>
      <button
        className="node-edit-btn"
        onClick={() => data.onEdit?.(id)}
        type="button"
      >
        Edit
      </button>
      <Handle type="source" position={Position.Right} />
    </div>
  );
};

// ========== React Flow Custom Node Types ==========
const StartNode = memo((props) => <NodeCard {...props} type="start" />);
const MessageNode = memo((props) => <NodeCard {...props} type="message" />);
const DecisionNode = memo((props) => <NodeCard {...props} type="decision" />);

// ========== Flow Canvas Component ==========
function FlowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onEditNode,
}) {
  // ========== Attach Edit Action To Node Data ==========
  const nodesWithActions = nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      onEdit: (id) => {
        const selected = nodes.find((item) => item.id === id);
        if (selected) onEditNode(selected);
      },
    },
  }));

  const nodeTypes = {
    start: StartNode,
    message: MessageNode,
    decision: DecisionNode,
  };

  // ========== Canvas UI ==========
  return (
    <section className="canvas-wrap">
      <ReactFlow
        nodes={nodesWithActions}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background gap={18} size={1} />
        <MiniMap pannable zoomable />
        <Controls />
      </ReactFlow>
    </section>
  );
}

export default FlowCanvas;
