import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const employees = db.prepare('SELECT * FROM employees ORDER BY name ASC').all();
    return NextResponse.json(employees);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, designation, department, joining_date, bank_name, account_number, ifsc_code } = body;

    const info = db.prepare(`
      INSERT INTO employees (name, email, phone, designation, department, joining_date, bank_name, account_number, ifsc_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, email, phone, designation, department, joining_date, bank_name, account_number, ifsc_code);

    // Create default salary structure
    db.prepare('INSERT INTO salary_structures (employee_id) VALUES (?)').run(info.lastInsertRowid);

    return NextResponse.json({ id: info.lastInsertRowid });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
