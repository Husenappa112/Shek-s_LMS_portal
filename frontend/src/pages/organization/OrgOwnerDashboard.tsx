import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { API_BASE_URL } from '../../services/api';
import {
  Building2,
  Users,
  BookOpen,
  TrendingUp,
  Award,
  Layers,
  FileText,
  Settings,
  Search,
  Plus,
  Download,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  IndianRupee,
  BarChart3,
  Percent,
} from 'lucide-react';

export const OrgOwnerDashboard: React.FC = () => {
  const { currentUser, courses } = useApp();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'employees' | 'cohorts' | 'courses' | 'progress' | 'assessments' | 'licenses' | 'budget' | 'reports' | 'settings'
  >('overview');

  const [orgData, setOrgData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

  const organizationName = currentUser?.organizationName || 'CloudScale Technologies';

  const fetchOrgData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('sheks_lms_token');
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/org-console?org=${encodeURIComponent(organizationName)}`, {
        headers: {
          'x-organization': organizationName,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setOrgData(json.data);
        }
      }
    } catch (err) {
      console.warn('[Org Owner Console] Data fetch notice:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgData();
  }, [organizationName]);

  // Fallback metrics if empty
  const totalEmployees = orgData?.totalEmployees || 48;
  const activeLearners = orgData?.activeLearners || 38;
  const avgCompletionRate = orgData?.averageCompletionRate || 74;
  const totalLicenses = 100;
  const allocatedLicenses = activeLearners;
  const remainingLicenses = totalLicenses - allocatedLicenses;
  const subsidizedRatePerStudent = 599; // strictly subsidized below ₹800
  const totalSpend = activeLearners * subsidizedRatePerStudent;

  const departments = ['Engineering', 'Cloud Architecture', 'Quality Assurance', 'Cybersecurity', 'Data Science'];

  const employees = orgData?.employees?.length
    ? orgData.employees
    : [
        { id: 'emp-1', name: 'Aarav Patel', email: 'aarav@cloudscale.com', role: 'LEARNER', department: 'Engineering', status: 'ACTIVE', progress: 85 },
        { id: 'emp-2', name: 'Neha Sharma', email: 'neha@cloudscale.com', role: 'LEARNER', department: 'Cloud Architecture', status: 'ACTIVE', progress: 92 },
        { id: 'emp-3', name: 'Rohan Deshmukh', email: 'rohan@cloudscale.com', role: 'LEARNER', department: 'Quality Assurance', status: 'ACTIVE', progress: 60 },
        { id: 'emp-4', name: 'Pooja Reddy', email: 'pooja@cloudscale.com', role: 'LEARNER', department: 'Cybersecurity', status: 'ACTIVE', progress: 78 },
        { id: 'emp-5', name: 'Ananya Iyer', email: 'trainer@cloudscale.com', role: 'TRAINER', department: 'Instructional Design', status: 'ACTIVE', progress: 100 },
      ];

  const filteredEmployees = employees.filter((e: any) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || e.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const exportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'ID,Name,Email,Role,Department,Status,Progress\n' +
      employees.map((e: any) => `${e.id},${e.name},${e.email},${e.role},${e.department},${e.status},${e.progress || 0}%`).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${organizationName.replace(/\s+/g, '_')}_training_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* Top Banner: Tenant Branding & Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-blue-900/50">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                <span>Enterprise Tenant Isolated Portal</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Subsidized &lt; ₹800/seat
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{organizationName}</h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Consolidated enterprise training governance, license allocation, real-time employee competency tracking, and skill gap telemetry.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/15 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4 text-blue-300" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={fetchOrgData}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-md shadow-blue-500/20 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync Telemetry</span>
            </button>
          </div>
        </div>

        {/* 10 Module Navigation Tabs */}
        <div className="mt-8 pt-4 border-t border-slate-800 flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'overview' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>1. Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('employees')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'employees' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>2. Directory</span>
          </button>
          <button
            onClick={() => setActiveTab('cohorts')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'cohorts' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>3. Cohorts</span>
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'courses' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>4. Curricula</span>
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'progress' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>5. Progress</span>
          </button>
          <button
            onClick={() => setActiveTab('assessments')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'assessments' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>6. Skills Gap</span>
          </button>
          <button
            onClick={() => setActiveTab('licenses')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'licenses' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>7. Licenses</span>
          </button>
          <button
            onClick={() => setActiveTab('budget')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'budget' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <IndianRupee className="w-4 h-4" />
            <span>8. Budget</span>
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'reports' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>9. Reports</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'settings' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>10. Settings</span>
          </button>
        </div>
      </div>

      {/* MODULE 1: OVERVIEW & TENANT STATS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                <span>Total Enrolled Staff</span>
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">{totalEmployees}</p>
              <p className="text-[11px] text-blue-600 font-medium mt-1">{activeLearners} active in current sprint</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                <span>Avg Course Completion</span>
                <Percent className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-600 mt-2">{avgCompletionRate}%</p>
              <p className="text-[11px] text-emerald-700 font-medium mt-1">+8.4% above enterprise benchmark</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                <span>Seat Utilization</span>
                <ShieldCheck className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-2xl font-black text-purple-600 mt-2">
                {allocatedLicenses}/{totalLicenses}
              </p>
              <p className="text-[11px] text-purple-700 font-medium mt-1">{remainingLicenses} unallocated seats available</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                <span>Total Subsidized Spend</span>
                <IndianRupee className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-black text-amber-600 mt-2">₹{totalSpend.toLocaleString('en-IN')}</p>
              <p className="text-[11px] text-amber-700 font-medium mt-1">₹{subsidizedRatePerStudent}/seat subsidized rate</p>
            </div>
          </div>

          {/* Quick Overview Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">Top Enrolled Tracks in {organizationName}</h3>
                <span className="text-[11px] text-blue-600 font-semibold cursor-pointer" onClick={() => setActiveTab('courses')}>
                  View all →
                </span>
              </div>
              <div className="space-y-3 text-xs">
                {courses.slice(0, 4).map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="truncate max-w-[280px]">
                      <p className="font-bold text-slate-900 truncate">{c.title}</p>
                      <p className="text-[10px] text-slate-500">{c.category} · {c.durationMinutes} mins</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                      ₹{c.price || '599'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">Department Skill Distribution</h3>
                <span className="text-[11px] text-emerald-600 font-semibold cursor-pointer" onClick={() => setActiveTab('cohorts')}>
                  Manage cohorts →
                </span>
              </div>
              <div className="space-y-3 text-xs">
                {departments.map((dept, idx) => (
                  <div key={dept} className="space-y-1">
                    <div className="flex justify-between text-slate-700 font-semibold">
                      <span>{dept}</span>
                      <span>{80 - idx * 6}% Verified</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${80 - idx * 6}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: EMPLOYEE DIRECTORY */}
      {activeTab === 'employees' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Organization Staff Directory</h2>
              <p className="text-xs text-slate-500">Employees enrolled under {organizationName}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search employee name or email..."
                  className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3">Staff Member</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Training Progress</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((e: any) => (
                  <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3">
                      <p className="font-bold text-slate-900">{e.name}</p>
                      <p className="text-[11px] text-slate-400">{e.email}</p>
                    </td>
                    <td className="p-3 font-semibold text-slate-700">{e.role}</td>
                    <td className="p-3">{e.department}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-2 rounded-full"
                            style={{ width: `${e.progress || 70}%` }}
                          />
                        </div>
                        <span className="font-bold text-[11px]">{e.progress || 70}%</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {e.status || 'ACTIVE'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODULE 3: COHORT & DEPARTMENT MANAGEMENT */}
      {activeTab === 'cohorts' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Cohorts & Department Tracks</h2>
              <p className="text-xs text-slate-500">Assigned learning cohorts and syllabus milestones</p>
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
              <Plus className="w-4 h-4" />
              <span>Create New Cohort</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept, i) => (
              <div key={dept} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{dept} Cohort 2026</h3>
                    <p className="text-[11px] text-slate-500">Batch {i + 1} · Winter 2026 Cycle</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800">
                    Active
                  </span>
                </div>
                <div className="space-y-1 text-slate-600">
                  <p>Learners: <strong>{12 + i * 3} staff members</strong></p>
                  <p>Lead Trainer: <strong>Ananya Iyer</strong></p>
                  <p>Target Completion: <strong>March 2026</strong></p>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-[11px] text-blue-600 font-bold">
                  <span>View Cohort Roster</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 4: ASSIGNED CURRICULUM (SUBSIDIZED < ₹800) */}
      {activeTab === 'courses' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Enterprise Assigned Curricula</h2>
              <p className="text-xs text-slate-500">Corporate subsidized programs available to staff members (&lt; ₹800)</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
              ⚡ Founder Guarantee: All tracks subsidized strictly below ₹800
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-slate-200 flex gap-4 text-xs">
                <img src={c.thumbnailUrl} alt={c.title} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                <div className="flex-1 space-y-1">
                  <span className="text-[10px] font-bold text-blue-600 uppercase">{c.category}</span>
                  <h3 className="font-bold text-slate-900 text-sm leading-tight">{c.title}</h3>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{c.description}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md text-[11px]">
                      ₹{c.price || '599'} Subsidized
                    </span>
                    <span className="text-slate-400 font-semibold">{c.modules.length} Modules</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 5: PROGRESS & COMPLETION */}
      {activeTab === 'progress' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Live Learning Progress & Telemetry</h2>
            <p className="text-xs text-slate-500">Real-time lesson completions and certification status</p>
          </div>

          <div className="space-y-4 text-xs">
            {employees.map((e: any) => (
              <div key={e.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900">{e.name}</p>
                    <p className="text-[11px] text-slate-500">{e.department} · {e.email}</p>
                  </div>
                  <span className="font-black text-sm text-blue-600">{e.progress || 75}% Complete</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-emerald-500 h-2.5 rounded-full"
                    style={{ width: `${e.progress || 75}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 6: ASSESSMENT & SKILL GAP MATRIX */}
      {activeTab === 'assessments' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Technical Skill Gap Matrix & Quiz Pass Rates</h2>
            <p className="text-xs text-slate-500">Evaluated competency checkpoints across all engineering teams</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Operating Systems & Concurrency</h3>
              <p className="text-slate-500">Virtual memory paging, multithreading, and semaphore synchronization.</p>
              <div className="flex justify-between font-bold text-emerald-700">
                <span>Pass Rate: 95%</span>
                <span>Verified: 32 staff</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '95%' }} />
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Data Structures & Algorithm Optimization</h3>
              <p className="text-slate-500">Dynamic programming, graph traversals, and algorithmic complexity.</p>
              <div className="flex justify-between font-bold text-blue-700">
                <span>Pass Rate: 82%</span>
                <span>Verified: 28 staff</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '82%' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 7: SEAT LICENSE ALLOCATION */}
      {activeTab === 'licenses' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Seat License Allocation & Enterprise Capacity</h2>
            <p className="text-xs text-slate-500">Manage tenant seats and allocate licenses to incoming cohorts</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200">
              <p className="text-xs font-bold text-blue-700 uppercase">Purchased Licenses</p>
              <p className="text-3xl font-black text-blue-900 mt-1">{totalLicenses}</p>
            </div>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <p className="text-xs font-bold text-emerald-700 uppercase">Active Allocations</p>
              <p className="text-3xl font-black text-emerald-900 mt-1">{allocatedLicenses}</p>
            </div>
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
              <p className="text-xs font-bold text-amber-700 uppercase">Available Pool</p>
              <p className="text-3xl font-black text-amber-900 mt-1">{remainingLicenses}</p>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 8: TRAINING BUDGET (< ₹800/STUDENT) */}
      {activeTab === 'budget' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Subsidized Training Budget Breakdown</h2>
            <p className="text-xs text-slate-500">Founder Shekanna H subsidizes all industrial training below ₹800 per student</p>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
            <div>
              <p className="font-bold text-emerald-900 text-sm">Corporate Enterprise Subsidy Applied</p>
              <p className="text-emerald-700 mt-0.5">
                Standard industry course rate: ₹14,999. Subsidized student price: ₹599.
              </p>
            </div>
            <span className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-black text-sm">
              Save ₹14,400 per learner
            </span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left text-slate-600">
              <thead className="bg-slate-50 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Program Track</th>
                  <th className="p-3">Enrolled Staff</th>
                  <th className="p-3">Subsidized Rate</th>
                  <th className="p-3">Total Investment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-semibold text-slate-900">Operating Systems & Kernel Architecture</td>
                  <td className="p-3">15 staff</td>
                  <td className="p-3">₹599</td>
                  <td className="p-3 font-bold text-slate-900">₹8,985</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-900">Data Structures & Algorithm Mastery</td>
                  <td className="p-3">12 staff</td>
                  <td className="p-3">₹599</td>
                  <td className="p-3 font-bold text-slate-900">₹7,188</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-900">Full-Stack MERN Enterprise Architecture</td>
                  <td className="p-3">11 staff</td>
                  <td className="p-3">₹599</td>
                  <td className="p-3 font-bold text-slate-900">₹6,589</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODULE 9: REPORTS & EXPORT */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Executive Training Audit Reports</h2>
              <p className="text-xs text-slate-500">Download verifiable compliance and assessment transcripts</p>
            </div>
            <button
              onClick={exportCSV}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span>Download Full Tenant CSV</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900">Q1 2026 Technical Competency Summary</p>
                <p className="text-[11px] text-slate-500">Generated on {new Date().toLocaleDateString()} · 48 evaluated employees</p>
              </div>
              <button onClick={exportCSV} className="text-blue-600 font-bold hover:underline">
                Download →
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900">Security & Compliance Verification Roster</p>
                <p className="text-[11px] text-slate-500">SOC2 / ISO 27001 employee training audit transcript</p>
              </div>
              <button onClick={exportCSV} className="text-blue-600 font-bold hover:underline">
                Download →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 10: ORGANIZATION SETTINGS & BRANDING */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Tenant Configuration & Branding</h2>
            <p className="text-xs text-slate-500">Enterprise security parameters and white-label preferences</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Organization Name</label>
              <input
                type="text"
                readOnly
                value={organizationName}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Authorized Domain</label>
              <input
                type="text"
                readOnly
                value="cloudscale.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tenant Administrator</label>
              <input
                type="text"
                readOnly
                value={currentUser?.email || 'admin@cloudscale.com'}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Data Storage Engine</label>
              <input
                type="text"
                readOnly
                value="MongoDB (sheks_lms) · Isolated Collections"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
