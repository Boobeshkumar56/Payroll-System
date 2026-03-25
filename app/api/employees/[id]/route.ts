import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const employee = db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
    if (!employee) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    return NextResponse.json(employee);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch employee' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, email, phone, designation, department, joining_date, bank_name, account_number, ifsc_code, status } = body;

    db.prepare(`
      UPDATE employees 
      SET name = ?, email = ?, phone = ?, designation = ?, department = ?, joining_date = ?, bank_name = ?, account_number = ?, ifsc_code = ?, status = ?
      WHERE id = ?
    `).run(name, email, phone, designation, department, joining_date, bank_name, account_number, ifsc_code, status, id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    db.prepare('DELETE FROM employees WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete employee' }, { status: 500 });
  }
}
