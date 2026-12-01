/**
 * Motor coherente de XP y Puntaje CEFR (escala 0.0 - 10.0) para SimpleEnglish.
 *
 * Reglas pedagógicas y anti-farming:
 * 1. Primera vez completando una historia:
 *    - A1: 50 XP | A2: 75 XP | B1+: 100 XP
 * 2. Repasos posteriores (2.ª vez en adelante):
 *    - 20% del valor base (A1: 10 XP | A2: 15 XP | B1+: 20 XP)
 * 3. Coherencia CEFR (Score 0.0 - 10.0):
 *    - A1 (0.0 – 2.9): 0 a 500 XP
 *    - A2 (3.0 – 5.9): 500 a 1500 XP (requiere al menos 1 historia A2/B1 completada)
 *    - B1 (6.0 – 8.9): 1500 a 3200 XP (requiere al menos 1 historia B1 completada)
 *    - B1+ (9.0 – 10.0): 3200 a 5000 XP (requiere al menos 5 historias B1 completadas)
 */

export type CefrRankCode = 'A1' | 'A2' | 'B1' | 'B1+';

export interface CompletedByLevel {
    A1: number;
    A2: number;
    B1: number;
}

export interface EnglishRankSummary {
    score: number;              // Ej. 3.8 (escala 0.0 a 10.0)
    maxScore: number;           // 10
    xp: number;                 // XP total acumulado
    cefrLevel: CefrRankCode;    // 'A1' | 'A2' | 'B1' | 'B1+'
    label: string;              // 'Principiante', 'Elemental', 'Intermedio', 'Intermedio Sólido'
    nextCefrLevel: string | null;
    progressInBand: number;     // 0 - 100% progreso visual dentro del nivel actual
    xpForNextBand: number | null;
    lockedByStoryLevel: string | null; // Mensaje claro si tiene XP suficiente pero le falta completar 1 historia del nivel siguiente
    completedByLevel: CompletedByLevel;
}

const STORY_BASE_XP: Record<string, number> = {
    A1: 50,
    A2: 75,
    B1: 100,
    B2: 120,
    C1: 140,
    C2: 160,
};

const REPEAT_XP_MULTIPLIER = 0.2; // 20% al repasar una historia ya completada

export function normalizeCefrBand(level: string | null | undefined): 'A1' | 'A2' | 'B1' {
    const upper = (level || 'A1').toUpperCase().trim();
    if (upper === 'A1') return 'A1';
    if (upper === 'A2') return 'A2';
    return 'B1'; // B1, B2, C1, C2 cuentan en la banda avanzada actual (B1+)
}

export function calculateStoryXp(level: string | null | undefined, isFirstCompletion: boolean): number {
    const upper = (level || 'A1').toUpperCase().trim();
    const baseXp = STORY_BASE_XP[upper] ?? 50;
    if (isFirstCompletion) {
        return baseXp;
    }
    return Math.max(5, Math.round(baseXp * REPEAT_XP_MULTIPLIER));
}

export function calculatePracticeGameXp(correctAnswers: number): number {
    const safeCorrect = Math.max(0, Math.min(15, Math.floor(correctAnswers)));
    return safeCorrect * 2; // +2 XP por acierto (máx. 30 XP por ronda)
}

function roundOneDecimal(value: number): number {
    return Math.round(value * 10) / 10;
}

export function calculateEnglishRank(xpInput: number, completedByLevel: CompletedByLevel): EnglishRankSummary {
    const xp = Math.max(0, Math.floor(xpInput || 0));
    const hasA2OrHigher = completedByLevel.A2 + completedByLevel.B1 >= 1;
    const hasB1 = completedByLevel.B1 >= 1;
    const hasB1Mastery = completedByLevel.B1 >= 5;

    // Banda A1: 0 - 500 XP -> 0.0 a 2.9
    if (xp < 500 || !hasA2OrHigher) {
        const capped = xp >= 500 && !hasA2OrHigher;
        const ratio = Math.min(1, xp / 500);
        const score = capped ? 2.9 : roundOneDecimal(ratio * 2.9);
        return {
            score,
            maxScore: 10,
            xp,
            cefrLevel: 'A1',
            label: 'Principiante',
            nextCefrLevel: 'A2',
            progressInBand: Math.round(ratio * 100),
            xpForNextBand: capped ? 0 : Math.max(0, 500 - xp),
            lockedByStoryLevel: capped
                ? 'Completa al menos 1 historia de nivel A2 para subir a rango A2 (3.0+).'
                : null,
            completedByLevel,
        };
    }

    // Banda A2: 500 - 1500 XP -> 3.0 a 5.9
    if (xp < 1500 || !hasB1) {
        const capped = xp >= 1500 && !hasB1;
        const ratio = Math.min(1, (xp - 500) / 1000);
        const score = capped ? 5.9 : roundOneDecimal(3.0 + ratio * 2.9);
        return {
            score,
            maxScore: 10,
            xp,
            cefrLevel: 'A2',
            label: 'Elemental',
            nextCefrLevel: 'B1',
            progressInBand: Math.round(ratio * 100),
            xpForNextBand: capped ? 0 : Math.max(0, 1500 - xp),
            lockedByStoryLevel: capped
                ? 'Completa al menos 1 historia de nivel B1 para subir a rango B1 (6.0+).'
                : null,
            completedByLevel,
        };
    }

    // Banda B1: 1500 - 3200 XP -> 6.0 a 8.9
    if (xp < 3200 || !hasB1Mastery) {
        const capped = xp >= 3200 && !hasB1Mastery;
        const ratio = Math.min(1, (xp - 1500) / 1700);
        const score = capped ? 8.9 : roundOneDecimal(6.0 + ratio * 2.9);
        const remainingB1 = Math.max(0, 5 - completedByLevel.B1);
        return {
            score,
            maxScore: 10,
            xp,
            cefrLevel: 'B1',
            label: 'Intermedio',
            nextCefrLevel: 'B1+',
            progressInBand: Math.round(ratio * 100),
            xpForNextBand: capped ? 0 : Math.max(0, 3200 - xp),
            lockedByStoryLevel: capped
                ? `Completa ${remainingB1} historia(s) más de nivel B1 para alcanzar el dominio B1+ (9.0+).`
                : null,
            completedByLevel,
        };
    }

    // Banda B1+: 3200 - 5000+ XP -> 9.0 a 10.0
    const ratio = Math.min(1, (xp - 3200) / 1800);
    const score = Math.min(10.0, roundOneDecimal(9.0 + ratio * 1.0));
    return {
        score,
        maxScore: 10,
        xp,
        cefrLevel: 'B1+',
        label: 'Intermedio Sólido',
        nextCefrLevel: null,
        progressInBand: Math.round(ratio * 100),
        xpForNextBand: null,
        lockedByStoryLevel: null,
        completedByLevel,
    };
}
