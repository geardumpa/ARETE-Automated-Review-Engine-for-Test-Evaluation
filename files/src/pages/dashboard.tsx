import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import axios from 'axios';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function DashboardPage() {
  const router = useRouter();
  const { examId } = router.query;
  const [analysis, setAnalysis] = useState<any>(null);

  useEffect(() => {
    async function fetchAnalysis() {
      if (!examId) return;
      try {
        const res = await axios.get(`/api/exam/${examId}`);
        setAnalysis(res.data);
      } catch (e) {
        console.error(e);
      }
    }
    fetchAnalysis();
  }, [examId]);

  if (!analysis) return <div className="min-h-screen p-8">Loading dashboard...</div>;

  const items = analysis.itemResults;
  const labels = items.map((it: any) => it.item);
  const difficultyData = items.map((it: any) => it.difficulty);
  const discriminationData = items.map((it: any) => it.discrimination);
  const decisions = items.reduce((acc: any, it: any) => {
    acc[it.decision] = (acc[it.decision] || 0) + 1;
    return acc;
  }, {});

  const barData = {
    labels,
    datasets: [
      { label: 'Difficulty (P)', data: difficultyData, backgroundColor: '#4f46e5' },
      { label: 'Discrimination (D)', data: discriminationData, backgroundColor: '#f59e0b' },
    ],
  };

  const pieData = {
    labels: Object.keys(decisions),
    datasets: [{ data: Object.values(decisions), backgroundColor: ['#10b981', '#f59e0b', '#ef4444'] }],
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex gap-4 mb-6">
          <div className="bg-white p-4 rounded shadow w-full">
            <h2 className="font-semibold mb-2">Analysis Dashboard</h2>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-blue-600 text-white p-3 rounded">Total Items: {analysis.summary.totalItems}</div>
              <div className="bg-green-600 text-white p-3 rounded">Avg Difficulty: {analysis.summary.avgDifficulty}</div>
              <div className="bg-amber-600 text-white p-3 rounded">Avg Discrimination: {analysis.summary.avgDiscrimination}</div>
              <div className="bg-teal-600 text-white p-3 rounded">Reliability: {analysis.reliabilityAlpha}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 bg-white p-4 rounded shadow">
            <Bar data={barData} />
          </div>
          <div className="bg-white p-4 rounded shadow">
            <Pie data={pieData} />
          </div>
        </div>

        <div className="bg-white mt-6 p-4 rounded shadow">
          <h3 className="font-medium mb-2">Item Analysis Table</h3>
          <table className="min-w-full text-left">
            <thead>
              <tr>
                <th>Item</th>
                <th>Difficulty</th>
                <th>Discrimination</th>
                <th>Decision</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it: any) => (
                <tr key={it.item}>
                  <td>{it.item}</td>
                  <td>{it.difficulty} ({it.difficultyLabel})</td>
                  <td>{it.discrimination} ({it.discriminationLabel})</td>
                  <td>{it.decision}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}