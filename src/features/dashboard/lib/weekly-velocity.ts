/**
 * Dados de exemplo (fictícios) para o gráfico de velocidade semanal.
 * O store não guarda histórico por semana; as semanas anteriores vêm daqui e
 * a semana corrente é substituída pelo valor real (tarefas concluídas no quadro).
 */
export interface WeeklyVelocityPoint {
    /** Rótulo curto no eixo (ex.: "S41") */
    label: string;
    /** Rótulo por extenso para o aria-label e o tooltip */
    longLabel: string;
    /** Tarefas concluídas na semana */
    done: number;
}

export const PAST_WEEKLY_VELOCITY: WeeklyVelocityPoint[] = [
    { label: "S41", longLabel: "Semana 41", done: 6 },
    { label: "S42", longLabel: "Semana 42", done: 9 },
    { label: "S43", longLabel: "Semana 43", done: 8 },
    { label: "S44", longLabel: "Semana 44", done: 11 },
    { label: "S45", longLabel: "Semana 45", done: 10 },
    { label: "S46", longLabel: "Semana 46", done: 12 },
    { label: "S47", longLabel: "Semana 47", done: 11 },
];

/** Configuração fictícia da sprint em andamento. */
export const CURRENT_SPRINT = {
    name: "Sprint 48",
    totalDays: 10,
    currentDay: 6,
} as const;

export function buildWeeklyVelocity(doneNow: number): WeeklyVelocityPoint[] {
    return [...PAST_WEEKLY_VELOCITY, { label: "S48", longLabel: "Semana 48 (atual)", done: doneNow }];
}
