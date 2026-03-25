'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion } from 'motion/react';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Briefcase,
  ArrowUpRight,
  ArrowDownRight,
  Activity
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend, description }: any) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col gap-1">
    <div className="flex justify-between items-center mb-2">
      <div className="p-2 rounded-md bg-slate-50 text-slate-600">
        <Icon size={18} />
      </div>
      {trend !== undefined && (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${trend > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">{title}</p>
    <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{value}</h3>
    {description && <p className="text-[10px] text-slate-400 mt-1">{description}</p>}
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <AppLayout><div className="flex items-center justify-center h-64 text-slate-400 text-sm font-medium">Initializing system...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="space-y-10">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">System Overview</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time performance metrics and workforce analytics.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Active Workforce" 
            value={stats.totalEmployees} 
            icon={Users} 
            trend={2.4}
            description="Total headcount across all regions"
          />
          <StatCard 
            title="Monthly Net Payroll" 
            value={`₹${stats.monthlyPayrollCost.toLocaleString()}`} 
            icon={DollarSign} 
            trend={1.2}
            description="Net disbursement for current cycle"
          />
          <StatCard 
            title="Statutory Deductions" 
            value={`₹${stats.totalDeductions.toLocaleString()}`} 
            icon={TrendingUp} 
            trend={-0.5}
            description="Aggregated tax and compliance"
          />
          <StatCard 
            title="Active Departments" 
            value="8" 
            icon={Briefcase} 
            description="Functional business units"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-slate-400" />
                <h2 className="text-sm font-bold text-slate-900">Recent Transactions</h2>
              </div>
              <button className="text-slate-400 text-[10px] font-bold uppercase tracking-widest hover:text-slate-900 transition-colors">Audit Log</button>
            </div>
            <div className="divide-y divide-slate-50">
              {stats.recentActivities.length === 0 ? (
                <div className="px-6 py-12 text-center text-slate-400 text-xs">No recent transaction data available.</div>
              ) : (
                stats.recentActivities.map((activity: any) => (
                  <div key={activity.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {activity.name.split(' ').map((n: any) => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{activity.name}</p>
                        <p className="text-[10px] text-slate-400">ID: PAY-{activity.id.toString().padStart(4, '0')} • {new Date(activity.processed_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-900">₹{activity.net_pay.toLocaleString()}</p>
                      <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-tighter">Settled</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 rounded-xl p-6 text-white">
              <h2 className="text-sm font-bold uppercase tracking-widest mb-4">System Health</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Database</span>
                  <span className="text-[10px] text-emerald-400 font-bold">OPTIMAL</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Auth Engine</span>
                  <span className="text-[10px] text-emerald-400 font-bold">ACTIVE</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Payroll Queue</span>
                  <span className="text-[10px] text-slate-400 font-bold">IDLE</span>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800">
                <button className="w-full bg-white text-slate-900 text-[10px] font-bold uppercase tracking-widest py-3 rounded-md hover:bg-slate-100 transition-colors">
                  System Diagnostics
                </button>
              </div>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-sm font-bold text-slate-900 mb-4">Quick Navigation</h2>
              <div className="grid grid-cols-2 gap-2">
                {['Workforce', 'Payroll', 'Reports', 'Settings'].map((item) => (
                  <button key={item} className="p-3 border border-slate-100 rounded-md text-[10px] font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-200 transition-all text-left">
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
