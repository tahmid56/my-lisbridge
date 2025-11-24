// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();

  if (body.username === 'admin' && body.password === 'lisbridge2025') {
    const response = NextResponse.json({ success: true });

    response.cookies.set({
      name: 'auth-token',
      value: 'authenticated',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 hours
    });

    return response;
  }

  return NextResponse.json({ error: 'Invalid' }, { status: 401 });
}