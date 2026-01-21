"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyWjr07AU5m2hvEZpjYL1bqwuydoOe7qvmu10GxM8P2CbgE9tYq82s2Jsd9NNAml4hpRg/exec";

// 🔒 SAME SECRET AS APPS SCRIPT
const SECRET_KEY = "CHANGE_THIS_TO_A_LONG_RANDOM_STRING";

export default function Page() {
  const params = useSearchParams();
  const respondentId = params.get("rid");

  const [prize, setPrize] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleDraw() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          respondentId: respondentId,
          secret: SECRET_KEY
        })
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setPrize(data.prize);
    } catch (err) {
      setError("Draw failed. Please contact supervisor.");
    }

    setLoading(false);
  }

  if (!respondentId) {
    return (
      <div style={{ textAlign: "center", marginTop: 50 }}>
        <h3>Invalid link</h3>
        <p>Respondent ID missing</p>
      </div>
    );
  }

  return (
    <div style={{ textAlign: "center", marginTop: 60 }}>
      <h2>Prize Draw</h2>

      {prize === null ? (
        <button
          onClick={handleDraw}
          disabled={loading}
          style={{ fontSize: 18, padding: "10px 20px" }}
        >
          {loading ? "Drawing..." : "Click to Draw"}
        </button>
      ) : (
        <h1>You won: {prize}</h1>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
