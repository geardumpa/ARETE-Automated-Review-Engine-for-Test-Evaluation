import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

export default function UploadPage() {
  const [responsesFile, setResponsesFile] = useState<File | null>(null);
  const [keyFile, setKeyFile] = useState<File | null>(null);
  const [examName, setExamName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!responsesFile || !keyFile) return alert('Please select both files.');
    setLoading(true);
    const fd = new FormData();
    fd.append('responses', responsesFile);
    fd.append('key', keyFile);
    fd.append('examName', examName || '');
    try {
      const res = await axios.post('/api/analyze', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const examId = res.data.examId;
      router.push(`/dashboard?examId=${examId}`);
    } catch (err: any) {
      alert(err?.response?.data?.error || String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded shadow">
        <h1 className="text-2xl font-semibold mb-4">Upload Data</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-2">Exam name (optional)</label>
            <input value={examName} onChange={(e) => setExamName(e.target.value)} className="border p-2 w-full rounded" placeholder="Midterm - Math 101" />
          </div>
          <div>
            <label className="block font-medium mb-2">Upload Student Responses (CSV)</label>
            <input type="file" accept=".csv,text/csv" onChange={(e) => setResponsesFile(e.target.files?.[0] ?? null)} />
          </div>
          <div>
            <label className="block font-medium mb-2">Upload Answer Key (CSV)</label>
            <input type="file" accept=".csv,text/csv" onChange={(e) => setKeyFile(e.target.files?.[0] ?? null)} />
          </div>
          <div>
            <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
              {loading ? 'Analyzing...' : 'Start Analysis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}