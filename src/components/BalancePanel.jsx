// ========== Balance Helpers ==========
function formatBalance(amount, currency) {
  if (amount === null || amount === undefined) return "--";
  return `${currency} ${Number(amount).toFixed(2)}`;
}

// ========== Balance Panel Component ==========
function BalancePanel({ deepgram, groq, loading, onRefresh }) {
  // ========== Balance UI ==========
  return (
    <section className="balance-panel">
      <div className="balance-header">
        <h3>API Balances</h3>
        <button type="button" className="secondary" onClick={onRefresh} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>
      <div className="balance-grid">
        <article className="balance-card">
          <h4>Deepgram</h4>
          <p className="balance-value">{formatBalance(deepgram.amount, deepgram.currency)}</p>
          <p className={`balance-msg ${deepgram.ok ? "ok" : "warn"}`}>{deepgram.message}</p>
        </article>
        <article className="balance-card">
          <h4>Groq</h4>
          <p className="balance-value">{formatBalance(groq.amount, groq.currency)}</p>
          <p className={`balance-msg ${groq.ok ? "ok" : "warn"}`}>{groq.message}</p>
        </article>
      </div>
    </section>
  );
}

export default BalancePanel;
