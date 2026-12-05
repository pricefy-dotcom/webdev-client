"use client";
import { useState } from "react";
import * as client from "./client";

// 6.2.2: can the Express server reach MongoDB?
export default function ConnectionStatus() {
  const [status, setStatus] = useState<any>(null);
  const [error, setError] = useState("");
  const readStatus = async () => {
    try {
      setStatus(await client.fetchStatus());
      setError("");
    } catch {
      setStatus(null);
      setError("Could not reach the Express server");
    }
  };
  return (
    <div id="wd-lab6-connection">
      <h3 className="text-xl font-semibold">MongoDB connection</h3>
      <button
        type="button"
        id="wd-read-connection-status"
        onClick={readStatus}
        className="my-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Read connection status
      </button>
      {status && (
        <p id="wd-connection-status">
          Status: <b>{status.status}</b> (database: {status.database})
        </p>
      )}
      {error && <p className="text-red-700">{error}</p>}
      <hr className="my-3" />
    </div>
  );
}
