import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import { parseResponsesCsv, parseKeyCsv, analyzeItems } from '../../lib/analysis';
import { PrismaClient } from '@prisma/client';

export const config = { api: { bodyParser: false } };

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST' });
  const form = new formidable.IncomingForm();
  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(400).json({ error: String(err) });
    const responsesPath = (files as any).responses?.filepath || (files as any).responses?.path || (files as any).responsesCsv?.filepath;
    const keyPath = (files as any).key?.filepath || (files as any).key?.path || (files as any).keyCsv?.filepath;
    if (!responsesPath || !keyPath) {
      return res.status(400).json({ error: 'Missing files. Upload responses and key CSV.' });
    }
    try {
      const respText = fs.readFileSync(responsesPath, 'utf8');
      const keyText = fs.readFileSync(keyPath, 'utf8');
      const { students } = parseResponsesCsv(respText);
      const key = parseKeyCsv(keyText);
      const analysis = analyzeItems(students, key);

      const examName = (fields.examName as string) || `Exam ${new Date().toISOString()}`;
      const exam = await prisma.exam.create({ data: { name: examName } });
      for (const it of analysis.itemResults) {
        await prisma.item.create({
          data: {
            examId: exam.id,
            itemCode: it.item,
            key: it.key,
            difficulty: it.difficulty,
            discrimination: it.discrimination,
            decision: it.decision,
            distractors: it.distractorStats
          }
        });
      }

      return res.status(200).json({ analysis, examId: exam.id });
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: String(e) });
    }
  });
}