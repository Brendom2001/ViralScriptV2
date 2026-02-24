"use client";

export default function GamificationDrawer({ open, onClose, children }) {
  if (!open) return null;

  return (
    <>
      <div style={styles.backdrop} onClick={onClose} />
      <aside style={styles.drawer}>
        <div style={styles.header}>
          <div style={styles.title}>Progresso</div>
          <button style={styles.closeBtn} onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>
        <div style={styles.content}>{children}</div>
      </aside>
    </>
  );
}

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.55)",
    backdropFilter: "blur(6px)",
    zIndex: 50,
  },
  drawer: {
    position: "fixed",
    top: 0,
    right: 0,
    height: "100vh",
    width: "min(420px, 92vw)",
    background: "rgba(16,16,20,0.92)",
    borderLeft: "1px solid rgba(255,255,255,0.10)",
    zIndex: 60,
    display: "flex",
    flexDirection: "column",
    padding: 16,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottom: "1px solid rgba(255,255,255,0.10)",
  },
  title: { fontSize: 14, fontWeight: 800, letterSpacing: 0.3, opacity: 0.95 },
  closeBtn: {
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(255,255,255,0.06)",
    color: "white",
    borderRadius: 10,
    padding: "6px 10px",
    cursor: "pointer",
    fontWeight: 700,
  },
  content: { paddingTop: 12, overflow: "auto" },
};