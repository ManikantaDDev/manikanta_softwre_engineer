import { NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { Message } from '@/models/Message';

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ messages: [], dbConfigured: false });
  }

  try {
    await connectDB();
    const docs = await Message.find()
      .sort({ createdAt: -1 })
      .lean<Record<string, unknown>[]>();

    return NextResponse.json({
      messages: docs.map((doc) => serializeDoc(doc)),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}
