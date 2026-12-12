import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { contactMessageSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import { Message } from '@/models/Message';

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured yet. Please add MONGODB_URI to .env.local.' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactMessageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await Message.create(parsed.data);

    return NextResponse.json(
      {
        message: 'Message received successfully',
        data: serializeDoc(created.toObject() as Record<string, unknown>),
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send message' },
      { status: 500 }
    );
  }
}
