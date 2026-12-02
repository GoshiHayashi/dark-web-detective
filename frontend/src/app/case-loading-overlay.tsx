"use client";

import { useEffect, useState } from "react";

export default function CaseLoadingOverlay() {
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [phase, setPhase] = useState<"loading" | "reveal">("loading");

  useEffect(() => {
    const raw = sessionStorage.getItem("dwd-case-opening");
    if (!raw) return;
    sessionStorage.removeItem("dwd-case-opening");

    let duration = 1900;
    try {
      const state = JSON.parse(raw) as {
        duration?: number;
        reducedMotion?: boolean;
      };
      duration = state.duration || duration;
      setReducedMotion(Boolean(state.reducedMotion));
    } catch {
      duration = 1200;
    }
    setPhase("loading");
    const startFadeTimer = window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("dwd-case-transition-start", {
          detail: { duration },
        }),
      );
      setPhase("reveal");
    }, 35);
    setVisible(true);
    const closeTimer = window.setTimeout(() => setVisible(false), duration);
    return () => {
      window.clearTimeout(startFadeTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`case-loading ${reducedMotion ? "reduced" : ""} ${phase === "reveal" ? "revealing" : ""}`} role="status" aria-live="polite">
      <div className="loading-file">
        <span className="loading-kicker">DARK WEB DETECTIVE · HỆ THỐNG HỒ SƠ</span>
        <div className="loading-seal">DWD</div>
        <strong>ĐANG MỞ HỒ SƠ</strong>
        <span>Chuẩn bị phòng điều tra…</span>
        <div className="loading-progress"><i /></div>
      </div>
    </div>
  );
}
