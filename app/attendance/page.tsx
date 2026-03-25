'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion } from 'motion/react';
import { Save, Calendar as CalendarIcon, CheckCircle2, ChevronDown } from 'lucide-react';

export default function AttendancePage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any>({});
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [totalDays, setTotalDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const [empRes, attRes] = await Promise.all([
        fetch('/api/employees'),
        fetch(`/api/attendance?month=${month}&year=${year}`)
      ]);
      const empData = await empRes.json();
      const attData = await attRes.json();
      
      setEmployees(empData.filter((e: any) => e.status === 'active'));
      
      const attMap: any = {};
      attData.forEach((a: any) => {
        attMap[a.employee_id] = a.present_days;
      });
      setAttendance(attMap);
      setLoading(false);
    };
    fetchData();
  }, [month, year]);

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const empId of Object.keys(attendance)) {
        await fetch('/api/attendance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employee_id: parseInt(empId),
            month,
            year,
            present_days: attendance[empId],
            total_working_days: totalDays
          })
        });
      }
      // Using a more professional notification style would be better, but for now just a simple feedback
      setSaving(false);
    } catch (error) {
      console.error('Failed to save attendance', error);
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Attendance</h2>
            <p className="text-sm text-slate-500">Track workforce presence for precise payroll calculation.</p>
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
            
            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm focus-within:ring-4 focus-within:ring-slate-900/5 transition-all">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Working Days</span>
              <input 
                type="number" 
                value={totalDays} 
                onChange={(e) => setTotalDays(parseInt(e.target.value))}
                className="w-10 bg-transparent border-none outline-none text-[11px] font-black text-slate-900 text-center"
              />
            </div>

            <button 
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-2.5 bg-slate-900 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-slate-900/10 flex items-center gap-2"
            >
              {saving ? 'Syncing...' : <><Save size={14} /> Commit Attendance</>}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Member</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unit</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Present Days</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-400">Loading attendance data...</td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-400">No active members found.</td>
                  </tr>
                ) : employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center text-[10px] font-bold border border-slate-200">
                          {emp.name[0]}
                        </div>
                        <span className="text-sm font-bold text-slate-900">{emp.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{emp.department}</span>
                    </td>
                    <td className="px-6 py-4">
                      <input 
                        type="number" 
                        max={totalDays}
                        min={0}
                        value={attendance[emp.id] || 0}
                        onChange={(e) => setAttendance({...attendance, [emp.id]: parseInt(e.target.value)})}
                        className="w-16 px-2 py-1 text-xs font-bold rounded border border-slate-200 outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50/50"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 max-w-[120px]">
                        <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${((attendance[emp.id] || 0) / totalDays) * 100}%` }}
                            className="h-full bg-slate-900"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                          {Math.round(((attendance[emp.id] || 0) / totalDays) * 100)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
