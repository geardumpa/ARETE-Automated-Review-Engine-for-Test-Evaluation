import { analyzeItems, parseResponsesCsv, parseKeyCsv } from '../src/lib/analysis';

const sampleResponses = `student_id,Q1,Q2,Q3
s1,A,B,A
s2,A,B,C
s3,B,B,A
s4,A,C,A
s5,A,B,A
s6,C,B,C
s7,A,B,A
s8,A,D,A
s9,B,B,B
s10,A,B,A
`;

const sampleKey = `item,answer
Q1,A
Q2,B
Q3,A
`;

test('analyzeItems computes P and D and alpha', () => {
  const { students } = parseResponsesCsv(sampleResponses);
  const key = parseKeyCsv(sampleKey);
  const result = analyzeItems(students, key);
  expect(result.summary.totalItems).toBe(3);
  expect(result.itemResults.length).toBe(3);
  result.itemResults.forEach((it) => {
    expect(typeof it.difficulty).toBe('number');
    expect(typeof it.discrimination).toBe('number');
    expect(it.decision).toMatch(/Retain|Revise|Reject/);
  });
  expect(typeof result.reliabilityAlpha).toBe('number');
});