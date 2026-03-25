import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const totalEmployees = db.prepare("SELECT COUNT(*) as count FROM employees WHERE status = 'active'").get() as any;
    const monthlyPayroll = db.prepare(`
      SELECT SUM(net_pay) as total_net, SUM(gross_salary - net_pay) as total_deductions 
      FROM payroll 
      WHERE month = strftime('%m', 'now') AND year = strftime('%Y', 'now')
    `).get() as any;

    const recentActivities = db.prepare(`
      SELECT p.*, e.name 
      FROM payroll p 
      JOIN employees e ON p.employee_id = e.id 
      ORDER BY p.processed_at DESC 
      LIMIT 5
    `).all();

    return NextResponse.json({
      totalEmployees: totalEmployees.count,
      monthlyPayrollCost: monthlyPayroll?.total_net || 0,
      totalDeductions: monthlyPayroll?.total_deductions || 0,
      recentActivities
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
