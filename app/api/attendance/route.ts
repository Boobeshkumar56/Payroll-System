import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const month = searchParams.get('month');
  const year = searchParams.get('year');

  try {
    const attendance = db.prepare('SELECT * FROM attendance WHERE month = ? AND year = ?').all(month, year);
    return NextResponse.json(attendance);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { employee_id, month, year, present_days, total_working_days } = body;

    db.prepare(`
      INSERT INTO attendance (employee_id, month, year, present_days, total_working_days)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(employee_id, month, year) DO UPDATE SET
        present_days = excluded.present_days,
        total_working_days = excluded.total_working_days
    `).run(employee_id, month, year, present_days, total_working_days);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
