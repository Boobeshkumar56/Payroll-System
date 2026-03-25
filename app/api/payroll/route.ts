import db from '@/lib/db';
import { NextResponse } from 'next/server';

// Payroll Calculation Logic
function calculatePayroll(salary: any, attendance: any, bonus: number = 0, deductions: number = 0) {
  const { basic_salary, hra, special_allowance, other_allowances } = salary;
  const { present_days, total_working_days } = attendance;

  const gross_fixed = basic_salary + hra + special_allowance + other_allowances;
  const attendance_ratio = present_days / total_working_days;
  const gross_actual = gross_fixed * attendance_ratio;

  // EPF: 12% of Basic
  const epf_employee = basic_salary * 0.12;
  const epf_employer = basic_salary * 0.12;

  // ESI: If gross <= 21000
  let esi_employee = 0;
  let esi_employer = 0;
  if (gross_fixed <= 21000) {
    // User specified: 1.75% employee + 4.75% employer
    esi_employee = gross_actual * 0.0175;
    esi_employer = gross_actual * 0.0475;
  }

  // Professional Tax (Simplified: 200 per month)
  const professional_tax = 200;

  // TDS (Simplified slabs)
  let annual_gross = (gross_actual + bonus - deductions) * 12;
  let tds_annual = 0;
  if (annual_gross > 1500000) tds_annual = (annual_gross - 1500000) * 0.3 + 187500;
  else if (annual_gross > 1200000) tds_annual = (annual_gross - 1200000) * 0.2 + 127500;
  else if (annual_gross > 900000) tds_annual = (annual_gross - 900000) * 0.15 + 82500;
  else if (annual_gross > 600000) tds_annual = (annual_gross - 600000) * 0.1 + 52500;
  else if (annual_gross > 300000) tds_annual = (annual_gross - 300000) * 0.05;
  
  const tds = tds_annual / 12;

  const net_pay = gross_actual + bonus - deductions - epf_employee - esi_employee - professional_tax - tds;

  return {
    gross_salary: gross_actual,
    epf_employee,
    epf_employer,
    esi_employee,
    esi_employer,
    professional_tax,
    tds,
    bonus,
    deductions,
    net_pay
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const month = searchParams.get('month');
  const year = searchParams.get('year');

  if (!month || !year) {
    return NextResponse.json({ error: 'Month and year are required' }, { status: 400 });
  }

  try {
    // Get all active employees who have attendance for the month
    // and join with their payroll record if it exists
    const query = `
      SELECT 
        e.id as employee_id, e.name, e.designation, e.department, e.email,
        p.id as payroll_id, p.gross_salary, p.epf_employee, p.epf_employer, p.esi_employee, p.esi_employer, p.professional_tax, p.tds, p.bonus, p.deductions, p.net_pay, p.status, p.processed_at,
        a.present_days, a.total_working_days
      FROM employees e
      JOIN attendance a ON e.id = a.employee_id AND a.month = ? AND a.year = ?
      LEFT JOIN payroll p ON e.id = p.employee_id AND p.month = ? AND p.year = ?
      WHERE e.status = 'active'
      ORDER BY e.name ASC
    `;
    
    const payrolls = db.prepare(query).all(month, year, month, year);
    return NextResponse.json(payrolls);
  } catch (error) {
    console.error('Fetch payroll error:', error);
    return NextResponse.json({ error: 'Failed to fetch payroll' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { month, year } = body;

    // Get all active employees with salary structures and attendance
    const data = db.prepare(`
      SELECT e.id, s.basic_salary, s.hra, s.special_allowance, s.other_allowances,
             a.present_days, a.total_working_days,
             p.bonus, p.deductions
      FROM employees e
      JOIN salary_structures s ON e.id = s.employee_id
      JOIN attendance a ON e.id = a.employee_id
      LEFT JOIN payroll p ON e.id = p.employee_id AND p.month = a.month AND p.year = a.year
      WHERE e.status = 'active' AND a.month = ? AND a.year = ?
    `).all(month, year);

    const results = [];
    const insert = db.prepare(`
      INSERT INTO payroll (employee_id, month, year, gross_salary, epf_employee, epf_employer, esi_employee, esi_employer, professional_tax, tds, bonus, deductions, net_pay, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')
      ON CONFLICT(employee_id, month, year) DO UPDATE SET
        gross_salary = excluded.gross_salary,
        epf_employee = excluded.epf_employee,
        epf_employer = excluded.epf_employer,
        esi_employee = excluded.esi_employee,
        esi_employer = excluded.esi_employer,
        professional_tax = excluded.professional_tax,
        tds = excluded.tds,
        bonus = excluded.bonus,
        deductions = excluded.deductions,
        net_pay = excluded.net_pay
    `);

    for (const row of data as any[]) {
      const calc = calculatePayroll(row, row, row.bonus || 0, row.deductions || 0);
      insert.run(
        row.id, month, year, calc.gross_salary, calc.epf_employee, calc.epf_employer,
        calc.esi_employee, calc.esi_employer, calc.professional_tax, calc.tds, calc.bonus, calc.deductions, calc.net_pay
      );
      results.push({ employee_id: row.id, ...calc });
    }

    return NextResponse.json({ success: true, processed: results.length });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { employee_id, month, year, bonus, deductions, status } = body;

    if (!employee_id || !month || !year) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // If updating bonus/deductions, we need to recalculate net_pay
    if (bonus !== undefined || deductions !== undefined) {
      const row = db.prepare(`
        SELECT e.id, s.basic_salary, s.hra, s.special_allowance, s.other_allowances,
               a.present_days, a.total_working_days,
               p.bonus as old_bonus, p.deductions as old_deductions
        FROM employees e
        JOIN salary_structures s ON e.id = s.employee_id
        JOIN attendance a ON e.id = a.employee_id
        LEFT JOIN payroll p ON e.id = p.employee_id AND p.month = a.month AND p.year = a.year
        WHERE e.id = ? AND a.month = ? AND a.year = ?
      `).get(employee_id, month, year) as any;

      if (!row) {
        return NextResponse.json({ error: 'Employee or attendance not found' }, { status: 404 });
      }

      const newBonus = bonus !== undefined ? bonus : (row.old_bonus || 0);
      const newDeductions = deductions !== undefined ? deductions : (row.old_deductions || 0);
      
      const calc = calculatePayroll(row, row, newBonus, newDeductions);

      db.prepare(`
        INSERT INTO payroll (employee_id, month, year, gross_salary, epf_employee, epf_employer, esi_employee, esi_employer, professional_tax, tds, bonus, deductions, net_pay, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')
        ON CONFLICT(employee_id, month, year) DO UPDATE SET
          bonus = excluded.bonus,
          deductions = excluded.deductions,
          net_pay = excluded.net_pay
      `).run(
        employee_id, month, year, calc.gross_salary, calc.epf_employee, calc.epf_employer,
        calc.esi_employee, calc.esi_employer, calc.professional_tax, calc.tds, calc.bonus, calc.deductions, calc.net_pay
      );
    }

    if (status !== undefined) {
      db.prepare(`
        UPDATE payroll 
        SET status = ? 
        WHERE employee_id = ? AND month = ? AND year = ?
      `).run(status, employee_id, month, year);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
