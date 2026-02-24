"use client";

import { useEffect, useMemo, useState } from "react";
import {
  loadState,
  saveState,
  ensureTodayMissions,
  setGoal,
  toggleMission,
} from "../lib/gamification";

const GOALS = [
  { id: "audiencia", label: "Crescer audiência" },
  { id: "vendas", label: "Vender mais" },
  { id: "autoridade", label: "Construir autoridade" },
  { id: "monetizar", label: "Monetizar canal" },
];

export default function GamificationPanel() {
  const [game, setGame] = useState(null);

  // carregar ao abrir a página
  useEffect(() => {
    const st = loadState();
    const fixed = ensureTodayMissions(st);
    setGame(fixed);
    saveState(fixed);
  }, []);

  // salvar sempre que mudar
  useEffect(() => {
    if (!game) return;
    saveState(game);
  }, [game]);

  const progress = useMemo(() => {
    if (!game) return { currentLevelXp: 0, nextLevelXp: 100, pct: 0 };
    const levelBase = (game.level - 1) * 100;
    const next = game.level * 100;
    const currentLevelXp = Math.max(0, game.xp - levelBase);
    const nextLevelXp = 100;
    const pct = Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100));
    return { currentLevelXp, nextLevelXp, pct };
  }, [game]);

  if (!game) {
    return (
      <div style={styles.card}>
        <div style={styles.title}>Carregando progresso...</div>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Missões do dia</div>
          <div style={styles.sub}>
            Level <b>{game.level}</b> • XP <b>{game.xp}</b> • Streak{" "}
            <b>{game.streak}</b> 🔥
          </div>
        </div>
      </div>

      <div style={styles.progressWrap}>
        <div style={styles.progressBar}>
          <div style={{ ...styles.progressFill, width: `${progress.pct}%` }} />
        </div>
        <div style={styles.progressText}>
          {progress.currentLevelXp}/{progress.nextLevelXp} XP (nível atual)
        </div>
      </div>

      {!game.goal ? (
        <div style={styles.goalBox}>
          <div style={styles.goalTitle}>Qual seu objetivo?</div>
          <div style={styles.goalGrid}>
            {GOALS.map((g) => (
              <button
                key={g.id}
                style={styles.goalBtn}
                onClick={() => setGame((prev) => setGoal(prev, g.id))}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div style={styles.missions}>
            {game.missions.map((m) => (
              <label key={m.id} style={styles.missionRow}>
                <input
                  type="checkbox"
                  checked={m.done}
                  onChange={() => setGame((prev) => toggleMission(prev, m.id))}
                />
                <span style={{ marginLeft: 10 }}>
                  {m.title} <span style={styles.xp}>+{m.xp} XP</span>
                </span>
              </label>
            ))}
          </div>

          <div style={styles.footer}>
            <div style={styles.tip}>
              Dica: completou 1 missão hoje = mantém streak.
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  card: {
    width: "100%",
    padding: 0,
    borderRadius: 0,
    background: "transparent",
    border: "none",
  },
  header: { display: "flex", justifyContent: "space-between", gap: 10 },
  title: { fontSize: 18, fontWeight: 700 },
  sub: { marginTop: 6, opacity: 0.85, fontSize: 13 },
  progressWrap: { marginTop: 14 },
  progressBar: {
    height: 10,
    borderRadius: 999,
    background: "rgba(255,255,255,0.10)",
    overflow: "hidden",
  },
  progressFill: {
  height: "100%",
  borderRadius: 999,
  background: "rgba(120,180,255,0.9)",
  transition: "width 320ms ease", // <<< AQUI anima a subida
  willChange: "width",
},
  progressText: { marginTop: 8, fontSize: 12, opacity: 0.8 },
  goalBox: { marginTop: 16 },
  goalTitle: { fontWeight: 700, marginBottom: 10 },
  goalGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  goalBtn: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.08)",
    color: "white",
    cursor: "pointer",
    fontWeight: 600,
  },
  missions: { marginTop: 14, display: "flex", flexDirection: "column", gap: 10 },
  missionRow: {
    display: "flex",
    alignItems: "center",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.15)",
  },
  xp: { marginLeft: 8, fontSize: 12, opacity: 0.8 },
  footer: { marginTop: 14, display: "flex", justifyContent: "space-between" },
  tip: { fontSize: 12, opacity: 0.7 },
};