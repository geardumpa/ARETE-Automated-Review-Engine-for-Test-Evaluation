// Core item analysis logic (TypeScript)
// Parses responses and keys, computes P (difficulty), D (discrimination), Cronbach's alpha,
// detects functional distractors (heuristic), and returns item results.

import { parse } from 'csv-parse/sync';

type Student = {
  id: string;
  answers: Record<string, string>;
  totalCorrect?: number;
};

export type ItemResult = {
  item: string;
  key: string;
  difficulty: number; // P
  discrimination: number; // D
  difficultyLabel: string;
  discriminationLabel: string;
  decision: 'Retain' | 'Revise' | 'Reject';
  distractorStats?: {
    option: string;
    upperPercent: number;
    lowerPercent: number;
    combinedPercent: number;
    isFunctional: boolean;
  }[];
};

function CronbachAlpha(itemScoreMatrix: number[][]): number {
  const k = itemScoreMatrix[0]?.length ?? 0;
  if (k <= 1) return 0;
  const n = itemScoreMatrix.length;
  const itemVars: number[] = [];
  for (let j = 0; j < k; j++) {
    const col: number[] = [];
    for (let i = 0; i < n; i++) col.push(itemScoreMatrix[i][j]);
    const mean = col.reduce((a, b) => a + b, 0) / n;
    const variance = col.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1 || 1);
    itemVars.push(variance);
  }
  const totals: number[] = [];
  for (let i = 0; i < n; i++) totals.push(itemScoreMatrix[i].reduce((a, b) => a + b, 0));
  const meanT = totals.reduce((a, b) => a + b, 0) / n;
  const varT = totals.reduce((s, v) => s + (v - meanT) ** 2, 0) / (n - 1 || 1);
  const sumItemVars = itemVars.reduce((a, b) => a + b, 0);
  const alpha = (k / (k - 1)) * (1 - sumItemVars / (varT || 1e-9));
  return Number.isFinite(alpha) ? alpha : 0;
}

function labelDifficulty(p: number): string {
  if (p <= 0.20) return 'Very Difficult';
  if (p <= 0.40) return 'Difficult';
  if (p <= 0.60) return 'Moderately Difficult';
  if (p <= 0.80) return 'Easy';
  return 'Very Easy';
}

function labelDiscrimination(d: number): string {
  if (d <= -0.60) return 'Questionable';
  if (d <= -0.20) return 'Not Discriminating';
  if (d <= 0.20) return 'Moderately Discriminating';
  if (d <= 0.60) return 'Discriminating';
  return 'Very Discriminating';
}

function decisionFromPD(p: number, d: number): 'Retain' | 'Revise' | 'Reject' {
  const pAccept = p >= 0.26 && p <= 0.75;
  const dAccept = d >= 0.20;
  if (dAccept && pAccept) return 'Retain';
  if (!dAccept && pAccept) return 'Revise';
  if (dAccept && !pAccept) return 'Revise';
  return 'Reject';
}

export function parseResponsesCsv(csvText: string): { students: Student[]; items: string[] } {
  const records = parse(csvText, { columns: true, skip_empty_lines: true });
  if (records.length === 0) return { students: [], items: [] };
  const header = Object.keys(records[0]).filter((h) => h !== 'student_id' && h !== 'id');
  const items = header;
  const students: Student[] = records.map((r: any) => {
    const id = r.student_id ?? r.id ?? String(Math.random()).slice(2, 8);
    const answers: Record<string, string> = {};
    for (const it of items) answers[it] = (r[it] ?? '').trim();
    return { id, answers };
  });
  return { students, items };
}

export function parseKeyCsv(csvText: string): Record<string, string> {
  const records = parse(csvText, { columns: true, skip_empty_lines: true });
  const map: Record<string, string> = {};
  for (const r of records as any[]) {
    const item = r.item ?? r.Item ?? r.question ?? r.Question;
    const answer = r.answer ?? r.Answer ?? r.key ?? r.Key;
    if (item) map[String(item).trim()] = String((answer ?? '')).trim();
  }
  return map;
}

export function analyzeItems(
  students: Student[],
  answerKey: Record<string, string>,
  options?: { functionalThresholdPercent?: number }
): {
  itemResults: ItemResult[];
  reliabilityAlpha: number;
  summary: { totalItems: number; avgDifficulty: number; avgDiscrimination: number };
} {
  const n = students.length;
  if (n === 0) {
    return { itemResults: [], reliabilityAlpha: 0, summary: { totalItems: 0, avgDifficulty: 0, avgDiscrimination: 0 } };
  }

  const itemCodes = Object.keys(answerKey);
  const k = itemCodes.length;
  const matrix: number[][] = new Array(n).fill(0).map(() => new Array(k).fill(0));
  for (let i = 0; i < n; i++) {
    let total = 0;
    for (let j = 0; j < k; j++) {
      const it = itemCodes[j];
      const studentAnswer = students[i].answers[it] ?? '';
      const correct = (studentAnswer || '').toString().trim().toUpperCase() === (answerKey[it] || '').toString().trim().toUpperCase();
      matrix[i][j] = correct ? 1 : 0;
      total += correct ? 1 : 0;
    }
    students[i].totalCorrect = total;
  }

  const sorted = [...students].sort((a, b) => (b.totalCorrect ?? 0) - (a.totalCorrect ?? 0));
  const groupSize = Math.max(1, Math.round(n * 0.27));
  const upper = sorted.slice(0, groupSize);
  const lower = sorted.slice(-groupSize);

  const alpha = CronbachAlpha(matrix);

  const itemResults: ItemResult[] = [];
  let sumP = 0, sumD = 0;
  const funcThreshold = options?.functionalThresholdPercent ?? 5;

  for (let j = 0; j < k; j++) {
    const it = itemCodes[j];
    const key = (answerKey[it] ?? '').toString().trim().toUpperCase();

    const upperCounts: Record<string, number> = {};
    const lowerCounts: Record<string, number> = {};
    for (const s of upper) {
      const a = (s.answers[it] ?? '').toString().trim().toUpperCase();
      upperCounts[a] = (upperCounts[a] ?? 0) + 1;
    }
    for (const s of lower) {
      const a = (s.answers[it] ?? '').toString().trim().toUpperCase();
      lowerCounts[a] = (lowerCounts[a] ?? 0) + 1;
    }

    const uCountKey = upperCounts[key] ?? 0;
    const lCountKey = lowerCounts[key] ?? 0;
    const totalInGroups = groupSize * 2;

    const p = (uCountKey + lCountKey) / (totalInGroups || 1);
    const d = (uCountKey - lCountKey) / (groupSize || 1);

    const allOptions = new Set<string>([...Object.keys(upperCounts), ...Object.keys(lowerCounts)]);
    const distractorStats: ItemResult['distractorStats'] = [];
    for (const opt of Array.from(allOptions).sort()) {
      const u = upperCounts[opt] ?? 0;
      const l = lowerCounts[opt] ?? 0;
      const upperPct = Math.round((u / (groupSize || 1)) * 10000) / 100;
      const lowerPct = Math.round((l / (groupSize || 1)) * 10000) / 100;
      const combinedPct = Math.round(((u + l) / (totalInGroups || 1)) * 10000) / 100;
      const isFunctional = opt !== key && lowerPct > upperPct && lowerPct >= funcThreshold;
      distractorStats.push({ option: opt, upperPercent: upperPct, lowerPercent: lowerPct, combinedPercent: combinedPct, isFunctional });
    }

    const difficultyLabel = labelDifficulty(p);
    const discriminationLabel = labelDiscrimination(d);
    const decision = decisionFromPD(p, d);
    sumP += p;
    sumD += d;

    itemResults.push({
      item: it,
      key,
      difficulty: Math.round(p * 100) / 100,
      discrimination: Math.round(d * 100) / 100,
      difficultyLabel,
      discriminationLabel,
      decision,
      distractorStats
    });
  }

  const avgP = k ? Math.round((sumP / k) * 100) / 100 : 0;
  const avgD = k ? Math.round((sumD / k) * 100) / 100 : 0;

  return {
    itemResults,
    reliabilityAlpha: Math.round(alpha * 100) / 100,
    summary: { totalItems: itemCodes.length, avgDifficulty: avgP, avgDiscrimination: avgD }
  };
}