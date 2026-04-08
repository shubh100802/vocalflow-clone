// ========== Shared Helpers ==========
const isConfiguredKey = (key) =>
  typeof key === "string" &&
  key.trim().length > 0 &&
  !key.includes("REPLACE_WITH_YOUR");

const normalizeAmount = (value) => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return null;
};

// ========== Deepgram Balance ==========
export async function fetchDeepgramBalance(apiKey) {
  if (!isConfiguredKey(apiKey)) {
    return {
      ok: false,
      amount: null,
      currency: "USD",
      message: "Set your Deepgram key in src/config/apiConfig.js",
    };
  }

  try {
    const projectsResp = await fetch("https://api.deepgram.com/v1/projects", {
      headers: { Authorization: `Token ${apiKey}` },
    });

    if (!projectsResp.ok) {
      return {
        ok: false,
        amount: null,
        currency: "USD",
        message: `Deepgram projects API failed (${projectsResp.status})`,
      };
    }

    const projectsJson = await projectsResp.json();
    const projectId = projectsJson?.projects?.[0]?.project_id;

    if (!projectId) {
      return {
        ok: false,
        amount: null,
        currency: "USD",
        message: "No Deepgram project found for this key.",
      };
    }

    const balancesResp = await fetch(
      `https://api.deepgram.com/v1/projects/${projectId}/balances`,
      { headers: { Authorization: `Token ${apiKey}` } }
    );

    if (!balancesResp.ok) {
      return {
        ok: false,
        amount: null,
        currency: "USD",
        message: `Deepgram balance API failed (${balancesResp.status})`,
      };
    }

    const balancesJson = await balancesResp.json();
    const firstBalance = balancesJson?.balances?.[0];
    const amount = normalizeAmount(firstBalance?.amount);
    const currency = firstBalance?.currency ?? "USD";

    if (amount === null) {
      return {
        ok: false,
        amount: null,
        currency,
        message: "Unable to read Deepgram balance amount.",
      };
    }

    return { ok: true, amount, currency, message: "Fetched successfully" };
  } catch (error) {
    return {
      ok: false,
      amount: null,
      currency: "USD",
      message: error?.message ?? "Deepgram request failed",
    };
  }
}

// ========== Groq Balance ==========
export async function fetchGroqBalance(apiKey) {
  if (!isConfiguredKey(apiKey)) {
    return {
      ok: false,
      amount: null,
      currency: "USD",
      message: "Set your Groq key in src/config/apiConfig.js",
    };
  }

  // Groq does not clearly document a public balance endpoint in API docs.
  // We try common dashboard billing paths and fallback gracefully.
  const candidates = [
    "https://api.groq.com/openai/v1/dashboard/billing/credit_grants",
    "https://api.groq.com/openai/v1/billing/credits",
  ];

  for (const url of candidates) {
    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });

      if (!response.ok) continue;
      const json = await response.json();

      const total =
        normalizeAmount(json?.total_available) ??
        normalizeAmount(json?.total_granted) ??
        normalizeAmount(json?.balance) ??
        normalizeAmount(json?.credits);

      if (total !== null) {
        return {
          ok: true,
          amount: total,
          currency: "USD",
          message: "Fetched successfully",
        };
      }
    } catch {
      // Continue to next candidate endpoint.
    }
  }

  return {
    ok: false,
    amount: null,
    currency: "USD",
    message: "Groq balance endpoint is not publicly available in current docs.",
  };
}
