// POST /api/devices/register
import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { z } from 'zod';

const schema = z.object({
  deviceId: z.string().min(1),
  deviceName: z.string().min(1),
  deviceType: z.string().min(1),
  status: z.enum(['online', 'offline']),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.parse(body);
    const device = store.register(parsed);
    return NextResponse.json(device, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: `Invalid data ${err}` }, { status: 400 });
  }
}