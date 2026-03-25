import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const structure = db.prepare('SELECT * FROM salary_structures WHERE employee_id = ?').get(id);
    return NextResponse.json(structure || {});
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch salary structure' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { basic_salary, hra, special_allowance, other_allowances } = body;

    db.prepare(`
      INSERT INTO salary_structures (employee_id, basic_salary, hra, special_allowance, other_allowances)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(employee_id) DO UPDATE SET
        basic_salary = excluded.basic_salary,
        hra = excluded.hra,
        special_allowance = excluded.special_allowance,
        other_allowances = excluded.other_allowances
    `).run(id, basic_salary, hra, special_allowance, other_allowances);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
