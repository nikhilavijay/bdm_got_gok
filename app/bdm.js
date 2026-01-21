"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { kv } from "@vercel/kv";

/*
  NOTE:
  This file combines frontend + backend logic.
  Vercel automatically splits server actions from client code.
*/

const PRIZES = [0, 10, 20, 30, 40];

// ---- SERVER ACTION (runs on server only) ----
export async function drawOnce(respondentId) {
  "use server";

  if (!respondentId) {
    throw new Error("Respondent ID missing");
  }

  const existing = await kv.get(respondentId);
  if (existing !== null) {
    return existing;
  }

  const prize = PRIZES[Math.floor(Math.random() * PRIZES.length)];
  await kv.set(respondentId, prize);

  return prize;
}

// ---- CLIENT PAGE ----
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
      const result = await drawOnce(respondentId);
      setPrize(result);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  if (!respondentId) {
    return (
      <div style={{ textAlign: "center", marginTop: 50 }}>
        <h3>Invalid link</h3>
        <p>Respondent ID missing.</p>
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
