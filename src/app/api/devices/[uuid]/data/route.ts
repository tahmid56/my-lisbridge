// app/api/devices/[uuid]/data/route.ts
import { NextResponse } from 'next/server';

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ uuid: string }> }  // ← It's a Promise now!
) {

  const { uuid } = await params;


  await new Promise(resolve => setTimeout(resolve, 400));


  const seed = uuid.split('-').reduce((a, b) => a + b.charCodeAt(0), 0);

  const mockResults = [
    { timestamp: minutesAgo(15),  testType: 'Glucose',           value: 95 + (seed % 40) - 20, unit: 'mg/dL' },
    { timestamp: minutesAgo(45),  testType: 'Glucose',           value: 108 + (seed % 50) - 25, unit: 'mg/dL' },
    { timestamp: minutesAgo(90),  testType: 'Glucose',           value: 132 + (seed % 60) - 30, unit: 'mg/dL' },
    { timestamp: minutesAgo(150), testType: 'Hemoglobin A1c',    value: Number((5.7 + (seed % 20) / 10).toFixed(1)), unit: '%' },
    { timestamp: minutesAgo(200), testType: 'Cholesterol (Total)', value: 168 + (seed % 60), unit: 'mg/dL' },
    { timestamp: minutesAgo(250), testType: 'HDL Cholesterol',  value: 52 + (seed % 30), unit: 'mg/dL' },
    { timestamp: minutesAgo(300), testType: 'Triglycerides',     value: 112 + (seed % 100), unit: 'mg/dL' },
    { timestamp: minutesAgo(360), testType: 'Creatinine',        value: Number((0.9 + (seed % 40) / 100).toFixed(2)), unit: 'mg/dL' },
  ].map(r => {
    let status: 'normal' | 'abnormal' = 'normal';
    if (r.testType === 'Glucose') {
      if (r.value < 70 || r.value > 140) status = 'abnormal';
    } else if (r.testType === 'Cholesterol (Total)' && r.value > 200) {
      status = 'abnormal';
    } else if (r.testType === 'Triglycerides' && r.value > 150) {
      status = 'abnormal';
    }
    return { ...r, status };
  });

  const count = 6 + (seed % 4);
  return NextResponse.json(mockResults.slice(0, count));
}