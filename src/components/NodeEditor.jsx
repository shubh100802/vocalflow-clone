// ========== Imports ==========
import { useEffect, useState } from "react";

// ========== Node Editor Component ==========
function NodeEditor({ node, onClose, onSave }) {
  // ========== Form State ==========
  const [label, setLabel] = useState("");
  const [text, setText] = useState("");

  // ========== Sync Form With Selected Node ==========
  useEffect(() => {
    if (!node) return;
    setLabel(node.data?.label ?? "");
    setText(node.data?.text ?? "");
  }, [node]);

  if (!node) return null;

  // ========== Modal UI ==========
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <h3>Edit Node</h3>
        <p className="meta">Node ID: {node.id}</p>
        <label>
          Label
          <input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Node label"
          />
        </label>
        <label>
          Text Content
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={4}
            placeholder="Node text..."
          />
        </label>
        <div className="actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => onSave({ id: node.id, label, text })}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default NodeEditor;
