// ========== Toolbar Component ==========
function Toolbar({ onAddNode, onRunFlow, onSaveFlow, onRefreshBalances }) {
  // ========== Toolbar UI ==========
  return (
    <header className="toolbar">
      <div className="brand">
        <h1>Vocalflow-style Flow Builder</h1>
        <p>Prototype for conversational flow design and simulation</p>
      </div>
      <div className="toolbar-actions">
        <button type="button" onClick={() => onAddNode("start")}>
          Add Start
        </button>
        <button type="button" onClick={() => onAddNode("message")}>
          Add Message
        </button>
        <button type="button" onClick={() => onAddNode("decision")}>
          Add Decision
        </button>
        <button type="button" className="secondary" onClick={onRunFlow}>
          Run Flow
        </button>
        <button type="button" className="secondary" onClick={onSaveFlow}>
          Save Flow
        </button>
        <button type="button" className="secondary" onClick={onRefreshBalances}>
          Refresh Balances
        </button>
      </div>
    </header>
  );
}

export default Toolbar;
