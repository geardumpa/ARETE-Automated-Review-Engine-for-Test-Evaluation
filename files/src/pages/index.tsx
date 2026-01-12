import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-3 bg-white p-6 rounded shadow">
            <h1 className="text-2xl font-semibold mb-2">Item Analysis System</h1>
            <p className="text-gray-600">Upload student responses and an answer key to run automated item analysis (difficulty, discrimination, reliability). Use the Upload Data page to start.</p>
            <div className="mt-4 space-x-2">
              <Link href="/upload"><a className="bg-blue-600 text-white px-4 py-2 rounded">Upload Data</a></Link>
              <Link href="/reports"><a className="bg-gray-200 px-4 py-2 rounded">Reports</a></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}