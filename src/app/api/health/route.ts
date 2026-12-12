import { NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured } from '@/lib/db';

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  if (!dbConfigured) {
    return NextResponse.json({
      ok: true,
      dbConfigured: false,
      dbConnected: false,
      message: 'MONGODB_URI is not configured yet.',
    });
  }

  try {
    await connectDB();
    return NextResponse.json({
      ok: true,
      dbConfigured: true,
      dbConnected: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        dbConfigured: true,
        dbConnected: false,
        error: error instanceof Error ? error.message : 'Database connection failed',
      },
      { status: 500 }
    );
  }
}
