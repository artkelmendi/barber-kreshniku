"use client";

import { useEffect, useState } from "react";
import { getStatus, type Status } from "./hours";

/** Live open/closed status (client only — SSR renders the static hours). */
export function useStatus() {
  const [status, setStatus] = useState<Status | null>(null);
  useEffect(() => {
    const up = () => setStatus(getStatus());
    up();
    const id = window.setInterval(up, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}
