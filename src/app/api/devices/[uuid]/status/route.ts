// app/api/devices/[uuid]/status/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { z } from 'zod';

const schema = z.object({
  status: z.enum(['online', 'offline']),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ uuid: string }> }  // ← Note: Promise!
) {
  try {
    const { uuid } = await context.params;  // ← Must await!
    const body = await req.json();
    const { status } = schema.parse(body);

    const updated = store.updateStatus(uuid, status);
    if (!updated) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}