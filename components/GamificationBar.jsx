"use client";

import { useEffect, useMemo, useState } from "react";
import { ensureTodayMissions, loadState, saveState } from "../lib/gamification";

export default function GamificationBar({ onOpen }) {
  const [game, setGame] = useState(null);

  useEffect(() => {
    const st = ensureTodayMissions(loadState());
    setGame(st);
    saveState(st);
  }, []);

  const ui = useMemo(() => {
    if (!game) return { level: 1, xp: 0, streak: 0, done: 0, total: 0 };
    const total = game.missions?.length || 0;
    const done = game.missions?.filter((m) => m.done).length || 0;
    return { level: game.level, xp: game.xp, streak: game.streak, done, total };
  }, [game]);

  return (
    <div style={styles.wrap}>
      <div style={styles.inner}>
        <div style={styles.left}>
          <span style={styles.pill}>🔥 Streak {ui.streak}</span>
          <span style={styles.pill}>Lvl {ui.level}</span>
          <span style={styles.pill}>XP {ui.xp}</span>
          <span style={styles.pill}>
            Missões {ui.done}/{ui.total}
          </span>
        </div>

        <button style={styles.btn} onClick={onOpen}>
          Ver missões →
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    width: "100%",
    position: "sticky",
    top: 0,
    zIndex: 40,
    background: "rgba(10,10,14,0.55)",
    borderBottom: "1px solid rgba(255,255,255,0.10)",
    backdropFilter: "blur(10px)",
  },
  inner: {
    maxWidth: 1150,
    margin: "0 auto",
    padding: "10px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  left: { display: "flex", gap: 8, flexWrap: "wrap" },
  pill: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(255,255,255,0.06)",
    color: "white",
    fontWeight: 700,
    opacity: 0.95,
  },
  btn: {
    fontSize: 12,
    padding: "8px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(120,180,255,0.18)",
    color: "white",
    cursor: "pointer",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
};