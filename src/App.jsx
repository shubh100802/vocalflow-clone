// ========== Imports ==========
import { useEffect, useMemo, useState } from "react";
import {
  addEdge,
  MarkerType,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import FlowCanvas from "./components/FlowCanvas";
import BalancePanel from "./components/BalancePanel";
import NodeEditor from "./components/NodeEditor";
import Toolbar from "./components/Toolbar";
import { API_CONFIG } from "./config/apiConfig";
import { fetchDeepgramBalance, fetchGroqBalance } from "./services/balanceService";

// ========== Node Factories And Initial Data ==========
const NODE_SIZE = { width: 220, height: 80 };

const makeNode = (nodeType, id, position) => {
  const baseData = {
    label: nodeType === "start" ? "Start" : nodeType === "message" ? "Message" : "Decision",
    text:
      nodeType === "start"
        ? "Flow begins here"
        : nodeType === "message"
          ? "Type your message..."
          : "Check condition",
  };

  return {
    id,
    type: nodeType,
    position,
    data: baseData,
    style: NODE_SIZE,
  };
};

const initialNodes = [
  makeNode("start", "start-1", { x: 80, y: 120 }),
  makeNode("message", "message-1", { x: 420, y: 120 }),
];

const initialEdges = [
  {
    id: "e-start-1-message-1",
    source: "start-1",
    target: "message-1",
    markerEnd: { type: MarkerType.ArrowClosed },
  },
];

const getOutgoingNodeIds = (edges, nodeId) =>
  edges.filter((edge) => edge.source === nodeId).map((edge) => edge.target);

// ========== App Component ==========
function App() {
  // ========== React State ==========
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [nextId, setNextId] = useState(2);
  const [editorNode, setEditorNode] = useState(null);
  const [runLogs, setRunLogs] = useState([]);
  const [balancesLoading, setBalancesLoading] = useState(false);
  const [deepgramBalance, setDeepgramBalance] = useState({
    ok: false,
    amount: null,
    currency: "USD",
    message: "Not fetched yet",
  });
  const [groqBalance, setGroqBalance] = useState({
    ok: false,
    amount: null,
    currency: "USD",
    message: "Not fetched yet",
  });

  const startNodeCount = useMemo(
    () => nodes.filter((node) => node.type === "start").length,
    [nodes]
  );

  // ========== Flow Canvas Actions ==========
  const onConnect = (params) => {
    setEdges((current) =>
      addEdge(
        {
          ...params,
          markerEnd: { type: MarkerType.ArrowClosed },
        },
        current
      )
    );
  };

  const addNode = (nodeType) => {
    if (nodeType === "start" && startNodeCount >= 1) {
      setRunLogs((current) => [
        ...current,
        "[Info] Start node already exists. Only one start node is allowed.",
      ]);
      return;
    }

    const id = `${nodeType}-${nextId}`;
    const x = 120 + (nextId % 4) * 260;
    const y = 260 + Math.floor(nextId / 4) * 150;
    setNextId((current) => current + 1);
    setNodes((current) => [...current, makeNode(nodeType, id, { x, y })]);
  };

  const saveNode = ({ id, label, text }) => {
    setNodes((current) =>
      current.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                label,
                text,
              },
            }
          : node
      )
    );
    setEditorNode(null);
  };

  // ========== Flow Simulation ==========
  const runFlow = () => {
    const startNode = nodes.find((node) => node.type === "start");
    if (!startNode) {
      setRunLogs(["[Error] No start node found. Add one to run the flow."]);
      return;
    }

    const logs = [];
    const visited = new Set();
    let currentId = startNode.id;
    let step = 1;

    while (currentId && step <= 50) {
      if (visited.has(currentId)) {
        logs.push(`[Warning] Loop detected at "${currentId}". Stopping execution.`);
        break;
      }
      visited.add(currentId);

      const node = nodes.find((item) => item.id === currentId);
      if (!node) {
        logs.push(`[Error] Node "${currentId}" was not found.`);
        break;
      }

      const text = node.data?.text ? ` | ${node.data.text}` : "";
      logs.push(`Step ${step}: ${node.type.toUpperCase()} - ${node.data?.label ?? node.id}${text}`);

      const outgoing = getOutgoingNodeIds(edges, node.id);
      if (!outgoing.length) {
        logs.push(`Flow ended at "${node.id}".`);
        break;
      }

      // Simple decision logic for prototype: pick the first outgoing edge.
      currentId = outgoing[0];
      step += 1;
    }

    if (step > 50) {
      logs.push("[Warning] Max step limit reached (50).");
    }

    logs.forEach((line) => console.log(line));
    setRunLogs(logs);
  };

  // ========== Flow Export ==========
  const saveFlow = () => {
    const payload = {
      app: "vocalflow-style-flow-builder",
      version: "0.0.1",
      exportedAt: new Date().toISOString(),
      nodes,
      edges,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "flow.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  // ========== Balance Fetch ==========
  const refreshBalances = async () => {
    setBalancesLoading(true);
    const [deepgram, groq] = await Promise.all([
      fetchDeepgramBalance(API_CONFIG.deepgramApiKey),
      fetchGroqBalance(API_CONFIG.groqApiKey),
    ]);
    setDeepgramBalance(deepgram);
    setGroqBalance(groq);
    setBalancesLoading(false);
  };

  // ========== Initial Load ==========
  useEffect(() => {
    refreshBalances();
  }, []);

  // ========== UI ==========
  return (
    <div className="app-shell">
      <Toolbar
        onAddNode={addNode}
        onRunFlow={runFlow}
        onSaveFlow={saveFlow}
        onRefreshBalances={refreshBalances}
      />
      <div className="main-area">
        <FlowCanvas
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onEditNode={(node) => setEditorNode(node)}
        />
        <aside className="run-panel">
          <BalancePanel
            deepgram={deepgramBalance}
            groq={groqBalance}
            loading={balancesLoading}
            onRefresh={refreshBalances}
          />
          <h3>Flow Run Output</h3>
          {runLogs.length === 0 ? (
            <p>Run flow to see steps here.</p>
          ) : (
            <ul>
              {runLogs.map((line, index) => (
                <li key={`${line}-${index}`}>{line}</li>
              ))}
            </ul>
          )}
        </aside>
      </div>
      <NodeEditor node={editorNode} onClose={() => setEditorNode(null)} onSave={saveNode} />
    </div>
  );
}

export default App;
