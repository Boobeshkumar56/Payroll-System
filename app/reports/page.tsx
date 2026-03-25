'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  Download, 
  Filter, 
  FileSpreadsheet,
  PieChart,
  ArrowRight,
  Calendar as CalendarIcon,
  Layers
} from 'lucide-react';

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    department: ''
  });

  useEffect(() => {
    let mounted = true;
    const fetchReports = async () => {
      setLoading(true);
      const query = new URLSearchParams({
        month: filters.month.toString(),
        year: filters.year.toString(),
      }).toString();
      
      const res = await fetch(`/api/payroll?${query}`);
      const data = await res.json();
      
      if (mounted) {
        let filteredData = data;
        if (filters.department) {
          filteredData = data.filter((h: any) => h.department === filters.department);
        }
        setReports(filteredData);
        setLoading(false);
      }
    };
    fetchReports();
    return () => { mounted = false; };
  }, [filters.month, filters.year, filters.department]);

  const departments = Array.from(new Set(reports.map(r => r.department)));

  const totalGross = reports.reduce((acc, r) => acc + r.gross_salary, 0);
  const totalNet = reports.reduce((acc, r) => acc + r.net_pay, 0);
  const totalDeductions = totalGross - totalNet;

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Analytics</h2>
            <p className="text-sm text-slate-500">Comprehensive financial insights and operational reporting.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-md px-3 py-1.5 shadow-sm">
              <CalendarIcon size={14} className="text-slate-400" />
              <select 
                value={filters.month} 
                onChange={(e) => setFilters({...filters, month: parseInt(e.target.value)})}
                className="bg-transparent border-none outline-none text-xs font-bold text-slate-900 appearance-none cursor-pointer pr-4"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </select>
              <select 
                value={filters.year} 
                onChange={(e) => setFilters({...filters, year: parseInt(e.target.value)})}
                className="bg-transparent border-none outline-none text-xs font-bold text-slate-900 appearance-none cursor-pointer"
              >
                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-md px-3 py-1.5 shadow-sm">
              <Layers size={14} className="text-slate-400" />
              <select 
                value={filters.department} 
                onChange={(e) => setFilters({...filters, department: e.target.value})}
                className="bg-transparent border-none outline-none text-xs font-bold text-slate-900 appearance-none cursor-pointer"
              >
                <option value="">All Units</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gross Disbursement</p>
            <h3 className="text-2xl font-bold mt-2 tabular-nums">₹{totalGross.toLocaleString()}</h3>
            <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-slate-900 w-full" />
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net Liability</p>
            <h3 className="text-2xl font-bold mt-2 tabular-nums">₹{totalNet.toLocaleString()}</h3>
            <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${(totalNet/totalGross)*100}%` }} />
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Retentions</p>
            <h3 className="text-2xl font-bold mt-2 tabular-nums">₹{totalDeductions.toLocaleString()}</h3>
            <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-rose-500" style={{ width: `${(totalDeductions/totalGross)*100}%` }} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <BarChart3 size={14} />
              Unit Distribution
            </h3>
            <button className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-bold text-[10px] uppercase tracking-widest transition-colors">
              <FileSpreadsheet size={14} />
              Export Dataset
            </button>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8">
              {departments.length === 0 ? (
                <p className="col-span-full text-center text-xs text-slate-400 py-12">No data available for the selected parameters.</p>
              ) : (
                departments.map(dept => {
                  const deptReports = reports.filter(r => r.department === dept);
                  const deptTotal = deptReports.reduce((acc, r) => acc + r.net_pay, 0);
                  const percentage = (deptTotal / totalNet) * 100;

                  return (
                    <div key={dept} className="space-y-3">
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{dept}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">{deptReports.length} Members</p>
                        </div>
                        <p className="text-sm font-bold text-slate-900 tabular-nums">₹{deptTotal.toLocaleString()}</p>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          className="h-full bg-slate-900"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
