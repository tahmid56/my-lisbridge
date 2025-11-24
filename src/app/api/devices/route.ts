// GET /api/devices
import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') as 'online' | 'offline' | null;
  const devices = store.getAll(status ?? undefined);
  return NextResponse.json(devices);
}