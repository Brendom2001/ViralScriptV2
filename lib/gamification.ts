export type Goal = "audiencia" | "vendas" | "autoridade" | "monetizar";

export type Mission = {
  id: string;
  title: string;
  xp: number;
  done: boolean;
};

export type GameState = {
  goal: Goal | null;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  missionsDate: string | null;   // YYYY-MM-DD
  missions: Mission[];
};

const STORAGE_KEY = "viralscript_game_v1";

function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function calcLevel(xp: number): number {
  // simples e viciante: cada 100 XP sobe 1 nível
  return Math.floor(xp / 100) + 1;
}

export function defaultMissions(goal: Goal): Mission[] {
  const base: Record<Goal, Mission[]> = {
    audiencia: [
      { id: "m1", title: "Gerar 2 ideias de vídeo", xp: 10, done: false },
      { id: "m2", title: "Postar 1 vídeo hoje", xp: 25, done: false },
      { id: "m3", title: "Analisar 1 vídeo viral do nicho", xp: 15, done: false },
    ],
    vendas: [
      { id: "m1", title: "Gerar 1 ideia com CTA", xp: 15, done: false },
      { id: "m2", title: "Postar 1 vídeo com oferta leve", xp: 30, done: false },
      { id: "m3", title: "Criar 1 variação de hook (3s)", xp: 10, done: false },
    ],
    autoridade: [
      { id: "m1", title: "Gerar 1 roteiro educativo", xp: 15, done: false },
      { id: "m2", title: "Postar 1 vídeo ensinando algo", xp: 25, done: false },
      { id: "m3", title: "Escrever 3 bullets de insights", xp: 10, done: false },
    ],
    monetizar: [
      { id: "m1", title: "Gerar 1 roteiro com retenção forte", xp: 15, done: false },
      { id: "m2", title: "Postar 1 vídeo com CTA p/ link", xp: 30, done: false },
      { id: "m3", title: "Analisar 1 vídeo viral e copiar estrutura", xp: 15, done: false },
    ],
  };

  return base[goal].map((m) => ({ ...m }));
}

export function loadState(): GameState {
  if (typeof window === "undefined") {
    // fallback server-side
    return {
      goal: null,
      xp: 0,
      level: 1,
      streak: 0,
      lastActiveDate: null,
      missionsDate: null,
      missions: [],
    };
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      goal: null,
      xp: 0,
      level: 1,
      streak: 0,
      lastActiveDate: null,
      missionsDate: null,
      missions: [],
    };
  }

  try {
    return JSON.parse(raw) as GameState;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return {
      goal: null,
      xp: 0,
      level: 1,
      streak: 0,
      lastActiveDate: null,
      missionsDate: null,
      missions: [],
    };
  }
}

export function saveState(state: GameState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function ensureTodayMissions(state: GameState): GameState {
  const today = todayISO();

  // Se mudou o dia, reseta missões e (se ontem teve atividade) mantém streak
  if (state.missionsDate !== today && state.goal) {
    return {
      ...state,
      missionsDate: today,
      missions: defaultMissions(state.goal),
    };
  }

  return state;
}

export function setGoal(state: GameState, goal: Goal): GameState {
  const today = todayISO();
  const next: GameState = {
    ...state,
    goal,
    missionsDate: today,
    missions: defaultMissions(goal),
  };
  next.level = calcLevel(next.xp);
  return next;
}

export function toggleMission(state: GameState, missionId: string): GameState {
  const today = todayISO();

  const missions = state.missions.map((m) =>
    m.id === missionId ? { ...m, done: !m.done } : m
  );

  // recalcular XP do dia (para evitar bugs de somar duas vezes)
  const baseXp = state.xp;
  const prevDone = state.missions.find((m) => m.id === missionId)?.done ?? false;
  const current = missions.find((m) => m.id === missionId);
  if (!current) return state;

  let xp = baseXp;
  if (!prevDone && current.done) xp += current.xp;
  if (prevDone && !current.done) xp -= current.xp;

  // streak: se completou pelo menos 1 missão hoje e ainda não marcou atividade hoje
  const didSomethingToday = missions.some((m) => m.done);
  let streak = state.streak;
  let lastActiveDate = state.lastActiveDate;

  if (didSomethingToday && state.lastActiveDate !== today) {
    // se ontem foi o último dia ativo, incrementa; senão inicia em 1
    if (state.lastActiveDate) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const y = yesterday.getFullYear();
      const m = String(yesterday.getMonth() + 1).padStart(2, "0");
      const d = String(yesterday.getDate()).padStart(2, "0");
      const yISO = `${y}-${m}-${d}`;

      streak = state.lastActiveDate === yISO ? state.streak + 1 : 1;
    } else {
      streak = 1;
    }
    lastActiveDate = today;
  }

  const level = calcLevel(xp);

  return {
    ...state,
    missions,
    xp,
    level,
    streak,
    lastActiveDate,
    missionsDate: state.missionsDate ?? today,
  };
}