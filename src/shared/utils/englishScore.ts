/**
 * Motor Pedagógico de XP (Esfuerzo) y Rango CEFR (Dominio Real) para SimpleEnglish.
 *
 * Separación clave (estándar EdTech):
 * 1. XP = Constancia y esfuerzo (historias, repasos al 20%, mini-juego Practicar).
 *    NO infla artificialmente el nivel CEFR.
 * 2. Puntaje CEFR (0.0 – 10.0) = Basado estrictamente en DOS pilares reales:
 *    - Pilar A: Historias ÚNICAS completadas del nivel correspondiente (anti-farming).
 *    - Pilar B: Minutos reales de Input Comprensible (escucha acumulada de historias completadas).
 *
 * Bandas CEFR:
 * - A1 (0.0 – 2.9): hasta 25 historias únicas A1+ Y 60 min de escucha real.
 * - A2 (3.0 – 5.9): requiere desbloquear A1 + al menos 1 historia A2; avanza hasta 25 historias únicas A2+ Y 180 min de escucha.
 * - B1 (6.0 – 8.9): requiere desbloquear A2 + al menos 1 historia B1; avanza hasta 25 historias únicas B1+ Y 360 min de escucha.
 * - B1+ (9.0 – 10.0): dominio intermedio sólido (hasta 600 min de inmersión acumulada).
 */

export type CefrRankCode = 'A1' | 'A2' | 'B1' | 'B1+';

export interface CompletedByLevel {
    A1: number;
    A2: number;
    B1: number;
}

export interface EnglishRankSummary {
    score: number;                      // Escala 0.0 a 10.0 (1 decimal)
    maxScore: number;                   // 10
    xp: number;                         // Esfuerzo acumulado (separado del puntaje CEFR)
    cefrLevel: CefrRankCode;            // 'A1' | 'A2' | 'B1' | 'B1+'
    label: string;                      // 'Principiante', 'Elemental', 'Intermedio', 'Intermedio Sólido'
    nextCefrLevel: string | null;
    progressInBand: number;             // 0 - 100% dentro del nivel actual
    listeningMinutes: number;           // Minutos reales de escucha acumulados
    targetListeningMinutes: number;     // Meta de minutos para completar el nivel actual
    storiesInBand: number;              // Historias únicas completadas que cuentan para el nivel actual
    targetStoriesInBand: number;        // Meta de historias únicas para el nivel actual
    requirementHint: string;            // Explicación honesta y clara de qué falta para el siguiente nivel
    lockedByStoryLevel: string | null;  // Aviso específico si completó los requisitos base pero le falta 1 historia del nivel siguiente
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

const REPEAT_XP_MULTIPLIER = 0.2;

// Metas realistas por nivel CEFR (Input Comprensible + Cobertura de Historias Únicas)
export const CEFR_TARGETS = {
    A1_STORIES: 25,
    A1_MINUTES: 60,     // 1 hora de escucha comprensible
    A2_STORIES: 25,
    A2_MINUTES: 180,    // 3 horas acumuladas
    B1_STORIES: 25,
    B1_MINUTES: 360,    // 6 horas acumuladas
    B1_PLUS_MINUTES: 600, // 10 horas acumuladas
} as const;

export function normalizeCefrBand(level: string | null | undefined): 'A1' | 'A2' | 'B1' {
    const upper = (level || 'A1').toUpperCase().trim();
    if (upper === 'A1') return 'A1';
    if (upper === 'A2') return 'A2';
    return 'B1';
}

export function calculateStoryXp(level: string | null | undefined, isFirstCompletion: boolean): number {
    const upper = (level || 'A1').toUpperCase().trim();
    const baseXp = STORY_BASE_XP[upper] ?? 50;
    if (isFirstCompletion) return baseXp;
    return Math.max(5, Math.round(baseXp * REPEAT_XP_MULTIPLIER));
}

export function calculatePracticeGameXp(correctAnswers: number): number {
    const safeCorrect = Math.max(0, Math.min(15, Math.floor(correctAnswers)));
    return safeCorrect * 2;
}

function roundOneDecimal(value: number): number {
    return Math.round(value * 10) / 10;
}

export function calculateEnglishRank(
    xpInput: number,
    completedByLevel: CompletedByLevel,
    listeningSecondsInput: number
): EnglishRankSummary {
    const xp = Math.max(0, Math.floor(xpInput || 0));
    const listeningMinutes = Math.max(0, Math.round((listeningSecondsInput || 0) / 60));

    const totalUniqueStories = completedByLevel.A1 + completedByLevel.A2 + completedByLevel.B1;
    const uniqueA2Plus = completedByLevel.A2 + completedByLevel.B1;
    const uniqueB1Plus = completedByLevel.B1;

    // 1) Banda A1 (0.0 – 2.9)
    // Progreso limitado por el pilar más bajo: historias únicas (meta 25) y minutos de escucha (meta 60 min)
    const a1StoriesRatio = Math.min(1, totalUniqueStories / CEFR_TARGETS.A1_STORIES);
    const a1MinutesRatio = Math.min(1, listeningMinutes / CEFR_TARGETS.A1_MINUTES);
    const a1Ready = totalUniqueStories >= CEFR_TARGETS.A1_STORIES && listeningMinutes >= CEFR_TARGETS.A1_MINUTES;

    if (!a1Ready || uniqueA2Plus < 1) {
        const capped = a1Ready && uniqueA2Plus < 1;
        // Progreso real: ponderación 50/50 pero topeado si uno de los pilares está en 0
        const combinedRatio = totalUniqueStories === 0
            ? 0
            : capped
            ? 1
            : Math.min(0.99, (a1StoriesRatio * 0.6 + a1MinutesRatio * 0.4));
        const score = capped ? 2.9 : roundOneDecimal(combinedRatio * 2.9);

        const missingStories = Math.max(0, CEFR_TARGETS.A1_STORIES - totalUniqueStories);
        const missingMinutes = Math.max(0, CEFR_TARGETS.A1_MINUTES - listeningMinutes);

        let requirementHint = '';
        if (capped) {
            requirementHint = '¡Dominaste A1! Completa al menos 1 historia A2 para subir al rango A2 (3.0+).';
        } else {
            const parts: string[] = [];
            if (missingStories > 0) parts.push(`${missingStories} historia(s) única(s)`);
            if (missingMinutes > 0) parts.push(`${missingMinutes} min de escucha`);
            requirementHint = `Para pasar a A2 te faltan ${parts.join(' y ')}.`;
        }

        return {
            score,
            maxScore: 10,
            xp,
            cefrLevel: 'A1',
            label: 'Principiante',
            nextCefrLevel: 'A2',
            progressInBand: Math.round(combinedRatio * 100),
            listeningMinutes,
            targetListeningMinutes: CEFR_TARGETS.A1_MINUTES,
            storiesInBand: totalUniqueStories,
            targetStoriesInBand: CEFR_TARGETS.A1_STORIES,
            requirementHint,
            lockedByStoryLevel: capped
                ? 'Completa al menos 1 historia de nivel A2 para desbloquear el rango A2 (3.0+).'
                : null,
            completedByLevel,
        };
    }

    // 2) Banda A2 (3.0 – 5.9)
    const a2StoriesRatio = Math.min(1, uniqueA2Plus / CEFR_TARGETS.A2_STORIES);
    const a2MinutesRatio = Math.min(
        1,
        Math.max(0, listeningMinutes - CEFR_TARGETS.A1_MINUTES) /
            (CEFR_TARGETS.A2_MINUTES - CEFR_TARGETS.A1_MINUTES)
    );
    const a2Ready = uniqueA2Plus >= CEFR_TARGETS.A2_STORIES && listeningMinutes >= CEFR_TARGETS.A2_MINUTES;

    if (!a2Ready || uniqueB1Plus < 1) {
        const capped = a2Ready && uniqueB1Plus < 1;
        const combinedRatio = capped ? 1 : Math.min(0.99, a2StoriesRatio * 0.6 + a2MinutesRatio * 0.4);
        const score = capped ? 5.9 : roundOneDecimal(3.0 + combinedRatio * 2.9);

        const missingStories = Math.max(0, CEFR_TARGETS.A2_STORIES - uniqueA2Plus);
        const missingMinutes = Math.max(0, CEFR_TARGETS.A2_MINUTES - listeningMinutes);

        let requirementHint = '';
        if (capped) {
            requirementHint = '¡Dominaste A2! Completa al menos 1 historia B1 para subir al rango B1 (6.0+).';
        } else {
            const parts: string[] = [];
            if (missingStories > 0) parts.push(`${missingStories} historia(s) A2+`);
            if (missingMinutes > 0) parts.push(`${missingMinutes} min de escucha`);
            requirementHint = `Para pasar a B1 te faltan ${parts.join(' y ')}.`;
        }

        return {
            score,
            maxScore: 10,
            xp,
            cefrLevel: 'A2',
            label: 'Elemental',
            nextCefrLevel: 'B1',
            progressInBand: Math.round(combinedRatio * 100),
            listeningMinutes,
            targetListeningMinutes: CEFR_TARGETS.A2_MINUTES,
            storiesInBand: uniqueA2Plus,
            targetStoriesInBand: CEFR_TARGETS.A2_STORIES,
            requirementHint,
            lockedByStoryLevel: capped
                ? 'Completa al menos 1 historia de nivel B1 para desbloquear el rango B1 (6.0+).'
                : null,
            completedByLevel,
        };
    }

    // 3) Banda B1 (6.0 – 8.9)
    const b1StoriesRatio = Math.min(1, uniqueB1Plus / CEFR_TARGETS.B1_STORIES);
    const b1MinutesRatio = Math.min(
        1,
        Math.max(0, listeningMinutes - CEFR_TARGETS.A2_MINUTES) /
            (CEFR_TARGETS.B1_MINUTES - CEFR_TARGETS.A2_MINUTES)
    );
    const b1Ready = uniqueB1Plus >= CEFR_TARGETS.B1_STORIES && listeningMinutes >= CEFR_TARGETS.B1_MINUTES;

    if (!b1Ready) {
        const combinedRatio = Math.min(0.99, b1StoriesRatio * 0.6 + b1MinutesRatio * 0.4);
        const score = roundOneDecimal(6.0 + combinedRatio * 2.9);

        const missingStories = Math.max(0, CEFR_TARGETS.B1_STORIES - uniqueB1Plus);
        const missingMinutes = Math.max(0, CEFR_TARGETS.B1_MINUTES - listeningMinutes);
        const parts: string[] = [];
        if (missingStories > 0) parts.push(`${missingStories} historia(s) B1`);
        if (missingMinutes > 0) parts.push(`${missingMinutes} min de escucha`);

        return {
            score,
            maxScore: 10,
            xp,
            cefrLevel: 'B1',
            label: 'Intermedio',
            nextCefrLevel: 'B1+',
            progressInBand: Math.round(combinedRatio * 100),
            listeningMinutes,
            targetListeningMinutes: CEFR_TARGETS.B1_MINUTES,
            storiesInBand: uniqueB1Plus,
            targetStoriesInBand: CEFR_TARGETS.B1_STORIES,
            requirementHint: `Para alcanzar dominio B1+ te faltan ${parts.join(' y ')}.`,
            lockedByStoryLevel: null,
            completedByLevel,
        };
    }

    // 4) Banda B1+ (9.0 – 10.0)
    const masteryRatio = Math.min(
        1,
        Math.max(0, listeningMinutes - CEFR_TARGETS.B1_MINUTES) /
            (CEFR_TARGETS.B1_PLUS_MINUTES - CEFR_TARGETS.B1_MINUTES)
    );
    const score = Math.min(10.0, roundOneDecimal(9.0 + masteryRatio * 1.0));

    return {
        score,
        maxScore: 10,
        xp,
        cefrLevel: 'B1+',
        label: 'Intermedio Sólido',
        nextCefrLevel: null,
        progressInBand: Math.round(masteryRatio * 100),
        listeningMinutes,
        targetListeningMinutes: CEFR_TARGETS.B1_PLUS_MINUTES,
        storiesInBand: uniqueB1Plus,
        targetStoriesInBand: CEFR_TARGETS.B1_STORIES,
        requirementHint:
            score >= 10
                ? '¡Has alcanzado el máximo dominio intermedio B1+ en SimpleEnglish!'
                : `Continúa sumando horas de escucha real hacia las ${Math.round(CEFR_TARGETS.B1_PLUS_MINUTES / 60)} horas de inmersión.`,
        lockedByStoryLevel: null,
        completedByLevel,
    };
}
