'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X,
  CreditCard,
  User,
  Building2,
  CalendarDays,
  MoreHorizontal
} from 'lucide-react';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
  const [salaryStructure, setSalaryStructure] = useState<any>({
    basic_salary: 0,
    hra: 0,
    special_allowance: 0,
    other_allowances: 0
  });

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchEmployees = async () => {
      const res = await fetch('/api/employees');
      const data = await res.json();
      if (mounted) {
        setEmployees(data);
        setLoading(false);
      }
    };
    fetchEmployees();
    return () => { mounted = false; };
  }, [refreshKey]);

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this employee?')) {
      await fetch(`/api/employees/${id}`, { method: 'DELETE' });
      setRefreshKey(prev => prev + 1);
    }
  };

  const openSalaryModal = async (employee: any) => {
    setSelectedEmployee(employee);
    const res = await fetch(`/api/salary-structures/${employee.id}`);
    const data = await res.json();
    setSalaryStructure(data);
    setIsSalaryModalOpen(true);
  };

  const saveSalaryStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/salary-structures/${selectedEmployee.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(salaryStructure)
    });
    setIsSalaryModalOpen(false);
  };

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase()) ||
    e.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Workforce</h2>
            <p className="text-sm text-slate-500">Manage your organization&apos;s human capital and structures.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-slate-900" size={16} />
              <input 
                type="text" 
                placeholder="Search records..." 
                className="pl-10 pr-4 py-2 text-sm rounded-md border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-all bg-white w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button 
              onClick={() => { setSelectedEmployee(null); setIsModalOpen(true); }}
              className="bg-slate-900 text-white px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95"
            >
              <Plus size={16} />
              Add Member
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Identity</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Role & Dept</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-400">Loading workforce data...</td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-400">No records found matching your search.</td>
                  </tr>
                ) : filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center text-xs font-bold border border-slate-200">
                          {employee.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{employee.name}</p>
                          <p className="text-[11px] text-slate-400">{employee.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-slate-900">{employee.designation}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">{employee.department}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tighter ${
                        employee.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        {employee.status}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => openSalaryModal(employee)}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-all"
                          title="Salary Structure"
                        >
                          <CreditCard size={14} />
                        </button>
                        <button 
                          onClick={() => { setSelectedEmployee(employee); setIsModalOpen(true); }}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-all"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(employee.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Employee Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/10 backdrop-blur-[2px]">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-lg w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-200"
            >
              <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">{selectedEmployee ? 'Update Member' : 'New Member'}</h2>
                  <p className="text-xs text-slate-400">Enter the professional details for the workforce record.</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-md transition-colors text-slate-400">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const data = Object.fromEntries(formData);
                const url = selectedEmployee ? `/api/employees/${selectedEmployee.id}` : '/api/employees';
                const method = selectedEmployee ? 'PUT' : 'POST';
                await fetch(url, {
                  method,
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(data)
                });
                setIsModalOpen(false);
                setRefreshKey(prev => prev + 1);
              }} className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Full Name</label>
                    <input name="name" defaultValue={selectedEmployee?.name} required className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email Address</label>
                    <input name="email" type="email" defaultValue={selectedEmployee?.email} required className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone Number</label>
                    <input name="phone" defaultValue={selectedEmployee?.phone} className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Designation</label>
                    <input name="designation" defaultValue={selectedEmployee?.designation} className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Department</label>
                    <input name="department" defaultValue={selectedEmployee?.department} className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Joining Date</label>
                    <input name="joining_date" type="date" defaultValue={selectedEmployee?.joining_date} className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  
                  <div className="md:col-span-2 pt-4">
                    <div className="h-[1px] bg-slate-100 w-full mb-6" />
                    <h3 className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                      <Building2 size={12} /> Financial Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bank Name</label>
                        <input name="bank_name" defaultValue={selectedEmployee?.bank_name} className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Account Number</label>
                        <input name="account_number" defaultValue={selectedEmployee?.account_number} className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">IFSC Code</label>
                        <input name="ifsc_code" defaultValue={selectedEmployee?.ifsc_code} className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 focus:ring-1 focus:ring-slate-900 outline-none transition-all" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-10">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-all">Discard</button>
                  <button type="submit" className="px-6 py-2 text-xs font-bold bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-all active:scale-95 shadow-sm">
                    {selectedEmployee ? 'Update Record' : 'Save Record'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Salary Modal */}
      <AnimatePresence>
        {/* Salary Structure Modal */}
        {isSalaryModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-200"
            >
              <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="space-y-1">
                  <h2 className="text-xl font-black tracking-tight text-slate-900 uppercase">Compensation Profile</h2>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Member: {selectedEmployee?.name}</p>
                </div>
                <button onClick={() => setIsSalaryModalOpen(false)} className="p-2.5 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={saveSalaryStructure} className="p-10 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  {/* Earnings Column */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                      <div className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
                      <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Fixed Earnings</span>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Basic Salary</label>
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 group-focus-within:text-slate-900 transition-colors">INR</span>
                        <input 
                          type="number" 
                          value={salaryStructure.basic_salary} 
                          onChange={(e) => setSalaryStructure({...salaryStructure, basic_salary: parseFloat(e.target.value) || 0})}
                          className="w-full pl-12 pr-4 py-3 text-sm font-bold rounded-lg border border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all bg-slate-50/30" 
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">HRA Allowance</label>
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 group-focus-within:text-slate-900 transition-colors">INR</span>
                        <input 
                          type="number" 
                          value={salaryStructure.hra} 
                          onChange={(e) => setSalaryStructure({...salaryStructure, hra: parseFloat(e.target.value) || 0})}
                          className="w-full pl-12 pr-4 py-3 text-sm font-bold rounded-lg border border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all bg-slate-50/30" 
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Allowances Column */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
                      <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Variable Pay</span>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Special Pay</label>
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 group-focus-within:text-slate-900 transition-colors">INR</span>
                        <input 
                          type="number" 
                          value={salaryStructure.special_allowance} 
                          onChange={(e) => setSalaryStructure({...salaryStructure, special_allowance: parseFloat(e.target.value) || 0})}
                          className="w-full pl-12 pr-4 py-3 text-sm font-bold rounded-lg border border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all bg-slate-50/30" 
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Other Benefits</label>
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 group-focus-within:text-slate-900 transition-colors">INR</span>
                        <input 
                          type="number" 
                          value={salaryStructure.other_allowances} 
                          onChange={(e) => setSalaryStructure({...salaryStructure, other_allowances: parseFloat(e.target.value) || 0})}
                          className="w-full pl-12 pr-4 py-3 text-sm font-bold rounded-lg border border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all bg-slate-50/30" 
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-slate-900/10">
                  <div className="text-center md:text-left">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">Total Monthly Gross</p>
                    <p className="text-3xl font-black text-white tracking-tighter">
                      INR {(salaryStructure.basic_salary + salaryStructure.hra + salaryStructure.special_allowance + salaryStructure.other_allowances).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <button 
                      type="button" 
                      onClick={() => setIsSalaryModalOpen(false)} 
                      className="flex-1 md:flex-none px-6 py-3 text-[11px] font-bold text-slate-400 hover:text-white transition-colors uppercase tracking-widest"
                    >
                      Discard
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 md:flex-none px-10 py-3 text-[11px] font-black bg-white text-slate-900 rounded-xl hover:bg-slate-100 transition-all active:scale-95 uppercase tracking-widest shadow-lg shadow-white/5"
                    >
                      Commit Changes
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
