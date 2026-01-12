import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  if (req.method !== 'GET') return res.status(405).json({ error: 'Only GET' });
  const examId = Number(id);
  const exam = await prisma.exam.findUnique({ where: { id: examId }, include: { items: true } });
  if (!exam) return res.status(404).json({ error: 'Exam not found' });

  const itemResults = exam.items.map((it) => ({
    item: it.itemCode,
    key: it.key,
    difficulty: it.difficulty,
    discrimination: it.discrimination,
    decision: it.decision,
    distractorStats: it.distractors,
    difficultyLabel: '', discriminationLabel: ''
  }));
  const totalItems = itemResults.length;
  const avgDifficulty = totalItems ? Math.round((itemResults.reduce((s, x) => s + x.difficulty, 0) / totalItems) * 100) / 100 : 0;
  const avgDiscrimination = totalItems ? Math.round((itemResults.reduce((s, x) => s + x.discrimination, 0) / totalItems) * 100) / 100 : 0;
  res.status(200).json({ itemResults, summary: { totalItems, avgDifficulty, avgDiscrimination }, reliabilityAlpha: 0 });
}