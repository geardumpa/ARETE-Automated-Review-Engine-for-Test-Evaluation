import { GetServerSideProps } from 'next';
import { PrismaClient } from '@prisma/client';
import React from 'react';

const prisma = new PrismaClient();

export default function ReportPage({ exam, itemResults }: any) {
  return (
    <div style={{ fontFamily: 'Inter, Arial, sans-serif', padding: 24 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 20 }}>Item Analysis Report</h1>
        <div>
          <div>{new Date(exam.createdAt).toLocaleString()}</div>
          <div>Exam: {exam.name}</div>
        </div>
      </header>

      <section style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 16 }}>Summary</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
          <tbody>
            <tr>
              <td style={{ padding: 8, border: '1px solid #ddd' }}>Total Items</td>
              <td style={{ padding: 8, border: '1px solid #ddd' }}>{itemResults.length}</td>
            </tr>
            <tr>
              <td style={{ padding: 8, border: '1px solid #ddd' }}>Average Difficulty (P)</td>
              <td style={{ padding: 8, border: '1px solid #ddd' }}>{(itemResults.reduce((s:any,x:any)=>s+x.difficulty,0)/itemResults.length).toFixed(2)}</td>
            </tr>
            <tr>
              <td style={{ padding: 8, border: '1px solid #ddd' }}>Average Discrimination (D)</td>
              <td style={{ padding: 8, border: '1px solid #ddd' }}>{(itemResults.reduce((s:any,x:any)=>s+x.discrimination,0)/itemResults.length).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2 style={{ fontSize: 16 }}>Item Details</h2>
        {itemResults.map((it: any) => (
          <div key={it.item} style={{ marginBottom: 16, padding: 12, border: '1px solid #eee' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div><strong>{it.item}</strong> — Key: {it.key}</div>
              <div>
                P: {it.difficulty} ({it.difficultyLabel}) &nbsp;|&nbsp; D: {it.discrimination} ({it.discriminationLabel}) &nbsp;|&nbsp;
                Decision: <strong>{it.decision}</strong>
              </div>
            </div>
            <div>
              <strong>Distractor Analysis (upper vs lower groups)</strong>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
                <thead>
                  <tr>
                    <th style={{ border: '1px solid #ddd', padding: 6 }}>Option</th>
                    <th style={{ border: '1px solid #ddd', padding: 6 }}>Upper %</th>
                    <th style={{ border: '1px solid #ddd', padding: 6 }}>Lower %</th>
                    <th style={{ border: '1px solid #ddd', padding: 6 }}>Combined %</th>
                    <th style={{ border: '1px solid #ddd', padding: 6 }}>Functional?</th>
                  </tr>
                </thead>
                <tbody>
                  {it.distractorStats?.map((d: any) => (
                    <tr key={d.option}>
                      <td style={{ border: '1px solid #ddd', padding: 6 }}>{d.option || '(blank)'}</td>
                      <td style={{ border: '1px solid #ddd', padding: 6 }}>{d.upperPercent}%</td>
                      <td style={{ border: '1px solid #ddd', padding: 6 }}>{d.lowerPercent}%</td>
                      <td style={{ border: '1px solid #ddd', padding: 6 }}>{d.combinedPercent}%</td>
                      <td style={{ border: '1px solid #ddd', padding: 6 }}>{d.isFunctional ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const { id } = ctx.params as any;
  const exam = await prisma.exam.findUnique({ where: { id: Number(id) }, include: { items: true, owner: true } });
  if (!exam) return { notFound: true };
  const itemResults = exam.items.map((it) => ({
    item: it.itemCode,
    key: it.key,
    difficulty: it.difficulty,
    discrimination: it.discrimination,
    decision: it.decision,
    distractorStats: it.distractors,
    difficultyLabel: '', discriminationLabel: ''
  }));
  return { props: { exam, itemResults } };
};