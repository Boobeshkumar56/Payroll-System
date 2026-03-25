'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  History, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  Search,
  Filter,
  FileText,
  CreditCard,
  Calendar as CalendarIcon
} from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function PayrollPage() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [processing, setProcessing] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchHistory = async () => {
      const res = await fetch(`/api/payroll?month=${month}&year=${year}`);
      const data = await res.json();
      if (mounted) {
        setHistory(data);
        setLoading(false);
      }
    };
    fetchHistory();
    return () => { mounted = false; };
  }, [month, year, refreshKey]);

  const runPayroll = async () => {
    if (!confirm(`Run payroll for ${new Date(0, month - 1).toLocaleString('default', { month: 'long' })} ${year}?`)) return;
    
    setProcessing(true);
    try {
      const res = await fetch('/api/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, year })
      });
      const data = await res.json();
      if (data.success) {
        setRefreshKey(prev => prev + 1);
      } else {
        console.error('Payroll error:', data.error);
      }
    } catch (e) {
      console.error('Failed to process payroll', e);
    } finally {
      setProcessing(false);
    }
  };

  const updatePayrollField = async (employeeId: number, field: string, value: number) => {
    try {
      const res = await fetch('/api/payroll', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          employee_id: employeeId, 
          month, 
          year, 
          [field]: value 
        })
      });
      if (res.ok) {
        setRefreshKey(prev => prev + 1);
      }
    } catch (e) {
      console.error('Failed to update payroll field', e);
    }
  };

  const markAsDistributed = async (employeeId: number) => {
    try {
      const res = await fetch('/api/payroll', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          employee_id: employeeId, 
          month, 
          year, 
          status: 'distributed' 
        })
      });
      if (res.ok) {
        setRefreshKey(prev => prev + 1);
      }
    } catch (e) {
      console.error('Failed to mark as distributed', e);
    }
  };

  const generatePayslip = async (p: any) => {
    const doc = new jsPDF() as any;
    
    // Header
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text('ENTERPRISE OS', 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('OFFICIAL SALARY STATEMENT', 105, 28, { align: 'center' });
    doc.text(`${new Date(0, p.month - 1).toLocaleString('default', { month: 'long' })} ${p.year}`, 105, 34, { align: 'center' });
    
    // Employee Details
    doc.setDrawColor(241, 245, 249);
    doc.line(20, 45, 190, 45);
    
    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.text(`MEMBER: ${p.name.toUpperCase()}`, 20, 55);
    doc.text(`ROLE: ${p.designation.toUpperCase()}`, 20, 62);
    doc.text(`UNIT: ${p.department.toUpperCase()}`, 20, 69);
    doc.text(`EMAIL: ${p.email}`, 120, 55);
    doc.text(`DATE: ${new Date(p.processed_at || Date.now()).toLocaleDateString()}`, 120, 62);
    
    // Salary Table
    doc.autoTable({
      startY: 80,
      head: [['Earnings', 'Amount', 'Deductions', 'Amount']],
      body: [
        ['Gross Salary', `INR ${p.gross_salary?.toFixed(2) || '0.00'}`, 'EPF (Employee)', `INR ${p.epf_employee?.toFixed(2) || '0.00'}`],
        ['Bonus', `INR ${p.bonus?.toFixed(2) || '0.00'}`, 'ESI (Employee)', `INR ${p.esi_employee?.toFixed(2) || '0.00'}`],
        ['', '', 'Prof. Tax', `INR ${p.professional_tax?.toFixed(2) || '0.00'}`],
        ['', '', 'TDS', `INR ${p.tds?.toFixed(2) || '0.00'}`],
        ['', '', 'Other Deductions', `INR ${p.deductions?.toFixed(2) || '0.00'}`],
        [{ content: 'Total Earnings', styles: { fontStyle: 'bold' } }, `INR ${(p.gross_salary + p.bonus).toFixed(2)}`, { content: 'Total Deductions', styles: { fontStyle: 'bold' } }, `INR ${(p.gross_salary + p.bonus - p.net_pay).toFixed(2)}`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 9 },
      bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    
    const finalY = (doc as any).lastAutoTable.finalY;
    
    // Net Pay
    doc.setFillColor(15, 23, 42);
    doc.rect(20, finalY + 10, 170, 15, 'F');
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.setFont(undefined, 'bold');
    doc.text(`NET PAYABLE: INR ${p.net_pay?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}`, 105, finalY + 20, { align: 'center' });
    
    // Footer
    doc.setFontSize(7);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text('This document is electronically generated and verified by Enterprise OS.', 105, 280, { align: 'center' });
    
    doc.save(`Payslip_${p.name}_${month}_${year}.pdf`);

    // Mark as distributed after export
    if (p.payroll_id) {
      await markAsDistributed(p.employee_id);
    }
  };

  const filteredHistory = history.filter(h => h.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Payroll</h2>
            <p className="text-sm text-slate-500">Execute and manage financial disbursements for your workforce.</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm focus-within:ring-4 focus-within:ring-slate-900/5 transition-all">
              <CalendarIcon size={14} className="text-slate-400" />
              <div className="flex items-center gap-2">
                <select 
                  value={month} 
                  onChange={(e) => setMonth(parseInt(e.target.value))}
                  className="bg-transparent border-none outline-none text-[11px] font-black text-slate-900 uppercase tracking-widest cursor-pointer appearance-none pr-2"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
                <div className="w-[1px] h-3 bg-slate-200" />
                <select 
                  value={year} 
                  onChange={(e) => setYear(parseInt(e.target.value))}
                  className="bg-transparent border-none outline-none text-[11px] font-black text-slate-900 uppercase tracking-widest cursor-pointer appearance-none"
                >
                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <button 
              onClick={runPayroll}
              disabled={processing}
              className="px-8 py-2.5 bg-slate-900 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-slate-900/10 flex items-center gap-2"
            >
              {processing ? 'Calculating...' : <><Play size={14} /> Execute Payroll</>}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <History size={14} />
              Workforce Payroll Ledger
            </h3>
            <div className="relative max-w-xs w-full group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={14} />
              <input 
                type="text" 
                placeholder="Filter by name..." 
                className="w-full pl-10 pr-4 py-2 rounded-md border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-900 text-xs transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Member</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Attendance</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bonus</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deductions</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net Payable</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-xs text-slate-400">Retrieving records...</td></tr>
                ) : filteredHistory.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-xs text-slate-400">No workforce data found for the selected period. Ensure attendance is synced.</td></tr>
                ) : (
                  filteredHistory.map((p) => (
                    <tr key={p.employee_id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold text-slate-900">{p.name}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">{p.designation}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{p.present_days}/{p.total_working_days}</span>
                          <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-slate-900" 
                              style={{ width: `${(p.present_days / p.total_working_days) * 100}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input 
                          type="number" 
                          defaultValue={p.bonus || 0}
                          onBlur={(e) => updatePayrollField(p.employee_id, 'bonus', parseFloat(e.target.value) || 0)}
                          className="w-20 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-slate-900 outline-none text-xs font-medium text-slate-600 tabular-nums transition-all"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input 
                          type="number" 
                          defaultValue={p.deductions || 0}
                          onBlur={(e) => updatePayrollField(p.employee_id, 'deductions', parseFloat(e.target.value) || 0)}
                          className="w-20 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-slate-900 outline-none text-xs font-medium text-rose-500 tabular-nums transition-all"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold text-slate-900 tabular-nums">₹{p.net_pay?.toLocaleString() || '0'}</span>
                      </td>
                      <td className="px-6 py-4">
                        {p.status === 'distributed' ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest">
                            <CheckCircle2 size={10} />
                            Distributed
                          </span>
                        ) : p.payroll_id ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest">
                            <History size={10} />
                            Processed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-widest">
                            <AlertCircle size={10} />
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => generatePayslip(p)}
                          disabled={!p.payroll_id}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-all inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest disabled:opacity-20"
                        >
                          <Download size={14} />
                          <span className="hidden md:inline">Export</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
