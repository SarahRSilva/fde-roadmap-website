"use client";
import { useEffect, useState } from "react";
/** True only after hydration: use it to gate anything that depends on today's date. */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
