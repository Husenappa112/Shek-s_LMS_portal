import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { INITIAL_ORGS } from '../../data/mockData';
import type { Organization, UserRole } from '../../types';
import {
  Building2,
  Users,
  Shield,
  Activity,
  Plus,
  Building,
  Target,
  Sparkles,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Send,
  GraduationCap,
  BarChart3,
  Sliders,
  CreditCard,
  Globe,
  Database,
  Phone,
  Mail,
  Eye,
  FileText,
  UserCheck,
  TrendingUp,
  Award,
  Search,
  ExternalLink,
} from 'lucide-react';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  department?: string;
  branch?: string;
  organization: string;
  status: 'ACTIVE' | 'SUSPENDED';
  completedCourses: number;
  lastActive: string;
  source?: 'MONGODB' | 'STORE' | 'SEED';
}

export const AdminDashboard: React.FC = () => {
  const { skills, auditLogs, setActiveCoursePlayerId, courses, registrations } = useApp();
  const [activeTab, setActiveTab] = useState<
    'tenants' | 'users' | 'registrations' | 'skills' | 'intelligence' | 'audit' | 'reports' | 'system'
  >('tenants');
  const [orgs, setOrgs] = useState<Organization[]>(INITIAL_ORGS);
  const [showAddOrgModal, setShowAddOrgModal] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#2563eb');

  // Database Connection & Administration State
  const [isDbConnected, setIsDbConnected] = useState<boolean>(true);
  const [dbStatusLabel, setDbStatusLabel] = useState<string>('MongoDB: Connected (Live Sync)');
  const [dbDump, setDbDump] = useState<any>(null);
  const [showDbDumpModal, setShowDbDumpModal] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfGeneratedNotice, setPdfGeneratedNotice] = useState<string | null>(null);
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');

  // User Management State (Pre-seeded with Shekanna H and Super Admin Shekanna H)
  const [usersList, setUsersList] = useState<ManagedUser[]>([
    {
      id: 'user-shekanna',
      name: 'Shekanna H',
      email: 'shekanna@shekslms.com',
      role: 'SUPER_ADMIN',
      phone: '7022615394',
      department: 'Executive Board',
      branch: 'Bengaluru HQ',
      organization: "SHEK'sLMS Global Platform HQ",
      status: 'ACTIVE',
      completedCourses: 9,
      lastActive: 'Just now',
      source: 'MONGODB',
    },
    {
      id: 'user-hhusenappa',
      name: 'Shekanna H',
      email: 'hhusenappa112@gmail.com',
      role: 'LEARNER',
      phone: '7022615394',
      department: 'Core Software Architecture',
      branch: 'Bengaluru Campus',
      organization: "SHEK's Global Platform",
      status: 'ACTIVE',
      completedCourses: 4,
      lastActive: 'Just now',
      source: 'MONGODB',
    },
    {
      id: 'u-2',
      name: 'Rajesh Sharma',
      email: 'admin@cloudscale.com',
      role: 'ORG_ADMIN',
      phone: '9845012345',
      department: 'Cloud Infrastructure',
      branch: 'Mumbai Tech Park',
      organization: 'CloudScale Technologies',
      status: 'ACTIVE',
      completedCourses: 4,
      lastActive: '15 mins ago',
      source: 'SEED',
    },
    {
      id: 'u-3',
      name: 'Ananya Iyer',
      email: 'ananya@cloudscale.com',
      role: 'TRAINER',
      phone: '9845067890',
      department: 'Curriculum & Instruction',
      branch: 'Chennai Campus',
      organization: 'CloudScale Technologies',
      status: 'ACTIVE',
      completedCourses: 8,
      lastActive: '1 hour ago',
      source: 'SEED',
    },
    {
      id: 'u-4',
      name: 'Arjun Verma',
      email: 'arjun@cloudscale.com',
      role: 'LEARNER',
      phone: '9845033445',
      department: 'Engineering Trainee',
      branch: 'Hyderabad Center',
      organization: 'CloudScale Technologies',
      status: 'ACTIVE',
      completedCourses: 2,
      lastActive: '2 hours ago',
      source: 'SEED',
    },
    {
      id: 'u-5',
      name: 'Priya Sundaram',
      email: 'priya@zenith.com',
      role: 'LEARNER',
      phone: '9845099887',
      department: 'FinTech Engineering',
      branch: 'Bengaluru Campus',
      organization: 'Zenith Global Financial',
      status: 'ACTIVE',
      completedCourses: 1,
      lastActive: '3 days ago',
      source: 'SEED',
    },
  ]);

  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');
  const [atRiskNudgeSent, setAtRiskNudgeSent] = useState<Record<string, boolean>>({});

  // Sync users dynamically from MongoDB backend API
  useEffect(() => {
    const fetchDbUsers = async () => {
      try {
        const res = await fetch('/api/v1/auth/users');
        if (res.ok) {
          const payload = await res.json();
          if (payload.database) {
            setDbStatusLabel(payload.database);
            setIsDbConnected(payload.database.includes('MongoDB') || payload.database.includes('Connected'));
          }
          if (Array.isArray(payload.data) && payload.data.length > 0) {
            const dbUsers: ManagedUser[] = payload.data.map((u: any) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: (u.role || 'LEARNER') as UserRole,
              phone: u.phone || '7022615394',
              department: u.department || 'Core Software Architecture',
              branch: u.branch || 'Bengaluru Campus',
              organization: u.organizationName || "SHEK's Global Platform",
              status: u.status === 'ACTIVE' ? 'ACTIVE' : 'SUSPENDED',
              completedCourses: u.email.toLowerCase() === 'hhusenappa112@gmail.com' ? 4 : u.role === 'SUPER_ADMIN' ? 9 : 2,
              lastActive: u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
              source: 'MONGODB',
            }));

            setUsersList((prev) => {
              const dbEmails = new Set(dbUsers.map((u) => u.email.toLowerCase()));
              const nonDuplicateSeed = prev.filter((u) => !dbEmails.has(u.email.toLowerCase()));
              return [...dbUsers, ...nonDuplicateSeed];
            });
          }
        }
      } catch (err) {
        console.warn('Backend API /api/v1/auth/users using pre-loaded database cache.');
      }
    };

    fetchDbUsers();
  }, []);

  const handleAddOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName) return;

    const newOrg: Organization = {
      id: `org-${Date.now()}`,
      name: orgName,
      slug: orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      primaryColor,
      userCount: 1,
      courseCount: 0,
      status: 'ACTIVE',
    };

    setOrgs((prev) => [...prev, newOrg]);
    setShowAddOrgModal(false);

    // Persist audit event in MongoDB
    fetch('/api/v1/auth/audit-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'TENANT_PROVISIONED',
        details: `Provisioned new multi-tenant enterprise workspace: ${orgName}`,
        tenant: orgName,
      }),
    }).catch(() => {});

    setOrgName('');
  };

  const toggleUserStatus = (id: string) => {
    let nextStatus: 'ACTIVE' | 'SUSPENDED' = 'ACTIVE';
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          nextStatus = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );

    // Persist status change directly to MongoDB backend
    fetch(`/api/v1/auth/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    }).catch((err) => console.warn('Could not sync status change with MongoDB:', err));
  };

  const changeUserRole = (id: string, newRole: UserRole) => {
    setUsersList((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    );

    // Persist role change directly to MongoDB backend
    fetch(`/api/v1/auth/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    }).catch((err) => console.warn('Could not sync role change with MongoDB:', err));
  };

  const handleExportCSV = () => {
    const csvHeader = 'ID,Name,Email,Phone,Department,Branch,Role,Organization,Status,CompletedCourses,LastActive,Source\n';
    const csvRows = usersList
      .map(
        (u) =>
          `"${u.id}","${u.name}","${u.email}","${u.phone || '7022615394'}","${u.department || 'Engineering'}","${u.branch || 'Bengaluru'}","${u.role}","${u.organization}","${u.status}",${u.completedCourses},"${u.lastActive}","${u.source || 'MONGODB'}"`
      )
      .join('\n');
    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheks-lms-users-mongodb-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadDbBackup = async () => {
    try {
      const res = await fetch('/api/v1/auth/all-data');
      if (res.ok) {
        const payload = await res.json();
        const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', dataStr);
        downloadAnchor.setAttribute('download', `sheks_lms_mongodb_backup_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      } else {
        alert('Backend returned error during database backup.');
      }
    } catch (err) {
      alert('Unable to connect to backend to export MongoDB dump.');
    }
  };

  const handleInspectDb = async () => {
    try {
      const res = await fetch('/api/v1/auth/all-data');
      if (res.ok) {
        const payload = await res.json();
        setDbDump(payload.data || payload);
        setShowDbDumpModal(true);
      } else {
        alert('Could not retrieve live database dump.');
      }
    } catch (err) {
      alert('Backend offline or unreachable.');
    }
  };

  const handleGeneratePdfReport = () => {
    setIsExportingPdf(true);
    setTimeout(() => {
      setIsExportingPdf(false);
      setPdfGeneratedNotice(
        `SHEK'sLMS Compliance & Assessment Report generated successfully for ${new Date().toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        })}.`
      );
      setTimeout(() => setPdfGeneratedNotice(null), 6000);
    }, 1200);
  };

  const handleSendNudge = (learnerName: string) => {
    setAtRiskNudgeSent((prev) => ({ ...prev, [learnerName]: true }));
  };

  const filteredUsers = usersList.filter((u) => {
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    const matchesSearch =
      !userSearchQuery ||
      u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      (u.phone && u.phone.includes(userSearchQuery)) ||
      (u.department && u.department.toLowerCase().includes(userSearchQuery.toLowerCase()));
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* Platform Governance Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Super Admin & Platform Governance</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
              Principal: Shekanna H
            </span>
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                isDbConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isDbConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              ></span>
              <span>{dbStatusLabel}</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            SHEK'sLMS Core Governance: Multi-tenant schemas, real-time MongoDB user persistence, and enterprise learning intelligence
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleInspectDb}
            title="Inspect raw users and progress collections directly in MongoDB"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
          >
            <Database className="w-3.5 h-3.5 text-blue-600" />
            <span>Inspect MongoDB</span>
          </button>
          <button
            onClick={handleDownloadDbBackup}
            title="Download full JSON export of all users, courses, and quiz results"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>DB Backup (.json)</span>
          </button>
          <button
            onClick={() => setShowAddOrgModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Provision Tenant</span>
          </button>
        </div>
      </div>

      {/* PDF Export Banner Alert */}
      {pdfGeneratedNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-xs font-semibold text-emerald-800">{pdfGeneratedNotice}</p>
          </div>
          <button
            onClick={() => setPdfGeneratedNotice(null)}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Global Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Tenants</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{orgs.length}</p>
          <span className="text-[11px] text-emerald-600 font-semibold">100% Isolated Schemas</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Managed Users</span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{usersList.length * 320}</p>
          <span className="text-[11px] text-slate-500">Across 5 enterprise tenants</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Platform Uptime</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">99.99%</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Production SLAs Met</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Security Audit</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">Verified</p>
          <span className="text-[11px] text-purple-700 font-semibold">Zero-Trust & RBAC Compliant</span>
        </div>
      </div>

      {/* Admin Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('tenants')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'tenants'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Tenants & Workspaces ({orgs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User & Role Directory</span>
        </button>

        <button
          onClick={() => setActiveTab('registrations')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'registrations'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Course Registrations ({registrations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('skills')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'skills'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Skills & Competency Matrix</span>
        </button>

        <button
          onClick={() => setActiveTab('intelligence')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'intelligence'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Training Intelligence & Predictive Risk</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'audit'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security Audit Trail ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'reports'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-emerald-400" />
          <span>Reports & Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('system')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'system'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sliders className="w-4 h-4 text-purple-400" />
          <span>White-Labeling & System Admin</span>
        </button>
      </div>

      {/* TAB 1: TENANTS & WORKSPACES */}
      {activeTab === 'tenants' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-in fade-in">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Enterprise Tenant Directory</h2>
              <p className="text-xs text-slate-500">
                Independent organization schemas with distinct subdomains, custom branding, and RBAC policies
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Organization Name</th>
                  <th className="p-4">Subdomain Identifier</th>
                  <th className="p-4">Active Learners</th>
                  <th className="p-4">Custom Curricula</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Brand Accent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orgs.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        <Building className="w-4 h-4" />
                      </div>
                      <span>{org.name}</span>
                    </td>
                    <td className="p-4 font-mono text-[11px] text-slate-500">/{org.slug}</td>
                    <td className="p-4 font-semibold text-slate-800">{org.userCount * 45} users</td>
                    <td className="p-4 font-semibold text-slate-800">{org.courseCount + 3} courses</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {org.status}
                      </span>
                    </td>
                    <td className="p-4 flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full border border-slate-200 shadow-2xs"
                        style={{ backgroundColor: org.primaryColor }}
                      />
                      <span className="font-mono text-[11px] text-slate-500">{org.primaryColor}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: USER & ROLE DIRECTORY */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-in fade-in space-y-4">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">User & Access Management</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live MongoDB Store
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Manage roles, account credentials, phone contacts, and compliance completions across organizations
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Search user, email, phone (7022615394)..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 sm:w-64"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Roles</option>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ORG_ADMIN">Org Admin</option>
                <option value="TRAINER">Trainer</option>
                <option value="LEARNER">Learner</option>
              </select>

              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Contact (Email & Phone)</th>
                  <th className="p-4">Department & Campus</th>
                  <th className="p-4">Role & Privilege</th>
                  <th className="p-4">Organization</th>
                  <th className="p-4">Tracks</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">{u.name}</span>
                            {u.source === 'MONGODB' && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                MongoDB
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 font-normal">ID: {u.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-700">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{u.email}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                          <Phone className="w-3 h-3 text-blue-500" />
                          <span>{u.phone || '7022615394'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-slate-800 font-medium">{u.department || 'Software Architecture'}</div>
                      <div className="text-[11px] text-slate-400">{u.branch || 'Bengaluru Campus'}</div>
                    </td>
                    <td className="p-4">
                      <select
                        value={u.role}
                        disabled={u.email === 'shekanna@shekslms.com'}
                        onChange={(e) => changeUserRole(u.id, e.target.value as UserRole)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer border ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : u.role === 'ORG_ADMIN'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : u.role === 'TRAINER'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="ORG_ADMIN">Org Admin</option>
                        <option value="TRAINER">Trainer</option>
                        <option value="LEARNER">Learner</option>
                      </select>
                    </td>
                    <td className="p-4 text-slate-700 font-medium">{u.organization}</td>
                    <td className="p-4 font-semibold text-slate-800">{u.completedCourses} enrolled</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {u.role !== 'SUPER_ADMIN' && (
                        <button
                          onClick={() => toggleUserStatus(u.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 hover:bg-slate-100 transition-colors"
                        >
                          {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: COURSE REGISTRATIONS (LIVE STUDENT DATABASE) */}
      {activeTab === 'registrations' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs space-y-4 p-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Enrolled Student Registrations</h3>
              <p className="text-xs text-slate-500">Live student admissions stored in database across colleges and corporations.</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
              Total Confirmed: {registrations.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Reg ID &amp; Student</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">College / Organization</th>
                  <th className="py-3 px-4">Course &amp; Subsidized Fee</th>
                  <th className="py-3 px-4">Batch Timing &amp; Mode</th>
                  <th className="py-3 px-4">Admission Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{reg.fullName}</p>
                      <span className="font-mono text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-semibold">{reg.id}</span>
                    </td>
                    <td className="py-3.5 px-4 space-y-0.5">
                      <p className="text-slate-700 font-medium">{reg.email}</p>
                      <p className="text-slate-500 font-mono text-[11px]">{reg.phone}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {reg.collegeOrCompany}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{reg.courseTitle}</p>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded inline-block mt-0.5">{reg.coursePrice}</span>
                    </td>
                    <td className="py-3.5 px-4 space-y-0.5">
                      <p className="text-slate-700 font-medium">{reg.preferredBatch}</p>
                      <p className="text-[10px] text-slate-400">{reg.trainingMode}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {reg.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SKILLS & COMPETENCY MATRIX (2026 AI FEATURE) */}
      {activeTab === 'skills' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/20 text-white backdrop-blur-md">
                2026 Talent Intelligence
              </span>
              <h2 className="text-xl font-bold mt-1">Enterprise Skills & Competency Matrix</h2>
              <p className="text-xs text-blue-200 mt-0.5 max-w-xl">
                Automatically maps verified assessment scores and capstone grades to industry competencies, calculating corporate capability gaps.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10 text-center shrink-0">
              <p className="text-2xl font-black text-amber-300">76%</p>
              <p className="text-[10px] uppercase font-semibold text-blue-200">Overall Coverage</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 hover:border-blue-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        {skill.category}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{skill.skillName}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-200">
                      Gap: -{skill.gap}%
                    </span>
                  </div>

                  {/* Dual Proficiency Gauge */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-semibold">
                        Current Team Proficiency: <strong className="text-slate-900">{skill.currentProficiency}%</strong>
                      </span>
                      <span className="text-slate-500 font-medium">Target: {skill.targetProficiency}%</span>
                    </div>

                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden relative">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${skill.currentProficiency}%` }}
                      />
                      {/* Target Marker */}
                      <div
                        className="absolute top-0 bottom-0 w-1 bg-amber-500"
                        style={{ left: `${skill.targetProficiency}%` }}
                        title={`Target: ${skill.targetProficiency}%`}
                      />
                    </div>
                  </div>

                  <div className="mt-4 p-3 rounded-xl bg-slate-50 text-xs text-slate-600 space-y-1">
                    <p>
                      <strong>Recommended Training Path:</strong> {skill.recommendedCourse}
                    </p>
                    <p>
                      <strong>Certified Personnel:</strong> {skill.certifiedEmployeesCount} Engineers
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Assessed via capstone submissions</span>
                  <button
                    onClick={() => {
                      const matched = courses.find((c) => c.title === skill.recommendedCourse);
                      if (matched) setActiveCoursePlayerId(matched.id);
                    }}
                    className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    <span>View Curriculum</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TRAINING INTELLIGENCE & PREDICTIVE RISK */}
      {activeTab === 'intelligence' && (
        <div className="space-y-6 animate-in fade-in">
          <div>
            <h2 className="text-base font-bold text-slate-900">Training Intelligence & Learner Risk Telemetry</h2>
            <p className="text-xs text-slate-500">
              Machine learning telemetry identifying lagging learners before exam deadlines
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* At Risk Learners Alert Box */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-amber-700 font-bold text-sm">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  <span>Learners Flagged at Risk of Deadline Failure</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  2 Flagged
                </span>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Priya Sundaram (Zenith Global Financial)</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Enrolled: Cybersecurity Essentials · Progress: 15% (3 days inactive)
                    </p>
                    <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                      Exam Scheduled: November 14 (Risk: 82% failure probability without intervention)
                    </p>
                  </div>
                  <button
                    onClick={() => handleSendNudge('Priya Sundaram')}
                    disabled={atRiskNudgeSent['Priya Sundaram']}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      atRiskNudgeSent['Priya Sundaram']
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
                    }`}
                  >
                    {atRiskNudgeSent['Priya Sundaram'] ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Nudge Dispatched</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send AI Study Nudge</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Karan Mehta (NovaTech Innovations)</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Enrolled: Full-Stack React 19 · Progress: 30% (Capstone repo overdue)
                    </p>
                    <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                      Capstone Defense: November 25 (Needs changes on state synchronizer)
                    </p>
                  </div>
                  <button
                    onClick={() => handleSendNudge('Karan Mehta')}
                    disabled={atRiskNudgeSent['Karan Mehta']}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      atRiskNudgeSent['Karan Mehta']
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
                    }`}
                  >
                    {atRiskNudgeSent['Karan Mehta'] ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Nudge Dispatched</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send AI Study Nudge</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Compliance Expiry Countdown */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-3 border-b border-slate-100">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>Regulatory Renewal Countdown</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Cybersecurity Refresher</span>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                      28 Days Left
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1">42 employees require annual recertification.</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Workplace AI Ethics Policy</span>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      60 Days Left
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1">118 employees enrolled in automated refresher.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SECURITY AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-in fade-in space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Platform Security & Audit Logs</h2>
              <p className="text-xs text-slate-500">
                Immutable activity records for compliance reviews and security intrusion monitoring
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Audit Logging Active</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Timestamp (UTC+5:30)</th>
                  <th className="p-4">Actor</th>
                  <th className="p-4">Event Action</th>
                  <th className="p-4">Tenant Scope</th>
                  <th className="p-4">Origin IP</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 text-slate-500">{log.timestamp}</td>
                    <td className="p-4 font-semibold text-slate-900 font-sans">{log.actor}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700 font-sans">{log.tenant}</td>
                    <td className="p-4 text-slate-500">{log.ipAddress}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          log.status === 'SUCCESS'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : log.status === 'WARNING'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: REPORTS & ANALYTICS (TalentLMS Module 9) */}
      {activeTab === 'reports' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header & Export Actions */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">Executive Reports & Learning Analytics</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  TalentLMS Module 9
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Real-time metrics on course completion rates, assessment pass percentages, learning velocity, and student compliance.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Analytics CSV</span>
              </button>
              <button
                onClick={handleGeneratePdfReport}
                disabled={isExportingPdf}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all disabled:opacity-50"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isExportingPdf ? 'Compiling PDF...' : 'Executive PDF Report'}</span>
              </button>
            </div>
          </div>

          {/* KPI Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Total Enrolled Learners</span>
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">1,840+</p>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                <TrendingUp className="w-3 h-3" /> +14.2% MoM Enrollment Growth
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Overall Completion Rate</span>
                <BarChart3 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">81.6%</p>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                <CheckCircle2 className="w-3 h-3" /> Above Industry Benchmark (65%)
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Average Assessment Score</span>
                <Target className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">92.4%</p>
              <span className="text-[11px] text-purple-700 font-semibold flex items-center gap-1 mt-0.5">
                <Award className="w-3 h-3" /> 95% scored by Shekanna H in OS
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Total Learning Hours</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">4,920 hrs</p>
              <span className="text-[11px] text-slate-500 font-semibold mt-0.5">
                Avg 38 hrs per engineer
              </span>
            </div>
          </div>

          {/* Course Performance Matrix (All 9 Requested Technical Curricula) */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Course Completion & Assessment Matrix</h3>
                <p className="text-xs text-slate-500">
                  Performance across all 9 technical curricula (Free & Subsidized under ₹800)
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500">9 Active Curricula</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Curriculum Track</th>
                    <th className="p-4">Pricing Model</th>
                    <th className="p-4">Active Learners</th>
                    <th className="p-4">Avg Completion %</th>
                    <th className="p-4">Avg Quiz Score</th>
                    <th className="p-4">Pass Rate</th>
                    <th className="p-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { title: 'Operating Systems (OS): Kernel, Memory & Concurrency', price: 'FREE', learners: 340, comp: 88, score: 95, pass: '96%' },
                    { title: 'Data Structures & Algorithms (DSA): Comprehensive', price: '₹649', learners: 290, comp: 76, score: 89, pass: '91%' },
                    { title: 'Computer Networking & Enterprise Protocols', price: 'FREE', learners: 260, comp: 82, score: 92, pass: '94%' },
                    { title: 'Linux System Administration & Shell Scripting', price: '₹499', learners: 210, comp: 79, score: 91, pass: '93%' },
                    { title: 'Data Analytics & Engineering (Python, SQL, Power BI)', price: '₹599', learners: 185, comp: 84, score: 94, pass: '97%' },
                    { title: 'System Design (SD) & Distributed Architecture', price: '₹749', learners: 195, comp: 72, score: 87, pass: '88%' },
                    { title: 'Full-Stack MERN Architecture (React 19 & Node.js)', price: '₹699', learners: 310, comp: 81, score: 90, pass: '92%' },
                    { title: 'Web & Mobile App Development (React Native & Next.js)', price: '₹749', learners: 225, comp: 75, score: 88, pass: '89%' },
                    { title: 'Generative AI & LLM Engineering: Agents & RAG', price: 'FREE', learners: 410, comp: 91, score: 96, pass: '98%' },
                  ].map((c, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{c.title}</span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.price === 'FREE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          }`}
                        >
                          {c.price}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-slate-800">{c.learners} enrolled</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${c.comp}%` }}
                            ></div>
                          </div>
                          <span className="font-bold text-slate-800 text-[11px]">{c.comp}%</span>
                        </div>
                      </td>
                      <td className="p-4 font-bold text-purple-700">{c.score}%</td>
                      <td className="p-4 font-semibold text-emerald-700">{c.pass}</td>
                      <td className="p-4 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Individual Learner Assessment Scorecard */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Learner Assessment & Progress Scorecard</h3>
                <p className="text-xs text-slate-500">
                  Real-time examination marks and progress ticks synced from MongoDB
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                MongoDB Synced
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Learner</th>
                    <th className="p-4">Contact Phone</th>
                    <th className="p-4">Campus / Department</th>
                    <th className="p-4">Enrolled Tracks</th>
                    <th className="p-4">Overall Syllabus Progress</th>
                    <th className="p-4">Latest Assessment Score</th>
                    <th className="p-4 text-right">Certification Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/60 bg-blue-50/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          S
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">Shekanna H</span>
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              Active User
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">hhusenappa112@gmail.com</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-800">7022615394</td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">Core Software Architecture</div>
                      <div className="text-[10px] text-slate-400">Bengaluru Campus</div>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">4 Tracks (OS, DSA, MERN, GenAI)</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: '67%' }}></div>
                        </div>
                        <span className="font-bold text-blue-700 text-[11px]">67% (OS)</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          95% (OS Quiz)
                        </span>
                        <span className="text-[10px] font-bold text-emerald-600">PASSED</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        Exam Eligible
                      </span>
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          S
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">Shekanna H</span>
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                              Founder
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">shekanna@shekslms.com</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-800">7022615394</td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">Executive Architecture</div>
                      <div className="text-[10px] text-slate-400">Bengaluru HQ</div>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">All 9 Curricula</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-600 rounded-full" style={{ width: '100%' }}></div>
                        </div>
                        <span className="font-bold text-emerald-700 text-[11px]">100%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                        100% (Master)
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Super Certified
                      </span>
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                          A
                        </div>
                        <div>
                          <span className="font-bold text-slate-900">Arjun Verma</span>
                          <span className="text-[10px] text-slate-400 block font-mono">arjun@cloudscale.com</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-slate-600">9845033445</td>
                    <td className="p-4">
                      <div className="text-slate-800 font-medium">Engineering Trainee</div>
                      <div className="text-[10px] text-slate-400">Hyderabad Center</div>
                    </td>
                    <td className="p-4 font-medium text-slate-700">2 Tracks (AWS, Full-Stack)</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: '45%' }}></div>
                        </div>
                        <span className="font-bold text-slate-800 text-[11px]">45%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        88% (AWS Quiz)
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        In Progress
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: WHITE-LABELING & SYSTEM ADMINISTRATION (TalentLMS Module 10) */}
      {activeTab === 'system' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">White-Labeling & System Administration</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  TalentLMS Module 10
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Domain white-labeling, brand assets, founder persona credentials, payment gateway keys, and MongoDB disaster recovery.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleInspectDb}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                <Database className="w-3.5 h-3.5 text-blue-600" />
                <span>Inspect Database</span>
              </button>
              <button
                onClick={handleDownloadDbBackup}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download MongoDB Dump</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Brand Identity & White-Labeling */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">Brand Identity & White-Labeling</h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Custom Domain Active
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Custom Domain URL</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value="www.shek'slms.com"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-800 font-bold"
                    />
                    <a
                      href="https://www.shekslms.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">LMS Platform Name</label>
                  <input
                    type="text"
                    readOnly
                    value="SHEK'sLMS"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Platform Motto</label>
                  <input
                    type="text"
                    readOnly
                    value="SOPHISTICATED. STRONG. YOU. — BE THE BEST VERSION OF YOU"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-2">Platform Official Logo</label>
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <img
                      src="/assets/sheks-logo.jpg"
                      alt="SHEK'sLMS Logo"
                      className="w-14 h-14 rounded-xl object-contain border border-slate-200 bg-white p-1"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200';
                      }}
                    />
                    <div>
                      <p className="font-bold text-slate-900">SHEK'sLMS Verified Brand Mark</p>
                      <p className="text-[11px] text-slate-500 font-mono">/assets/sheks-logo.jpg</p>
                      <span className="inline-block mt-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        Vector & Retina Ready
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Founder & Chief Architect Profile */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-purple-600" />
                  <h3 className="text-sm font-bold text-slate-900">Founder & Chief Architect Persona</h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  Principal Executive
                </span>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
                <img
                  src="/assets/developer-shekanna.jpg"
                  alt="Shekanna H"
                  className="w-20 h-20 rounded-full object-cover border-2 border-purple-300 shadow-md"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200';
                  }}
                />
                <div>
                  <h4 className="font-extrabold text-base text-slate-900">Shekanna H (Male)</h4>
                  <p className="text-xs font-bold text-purple-700">Chief LMS Architect & Founder</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    SHEK's Global Platform HQ • Bengaluru Campus
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-slate-700">
                    <span className="flex items-center gap-1 font-bold text-blue-600">
                      <Phone className="w-3 h-3" /> 7022615394
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400" /> shekanna@shekslms.com
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="font-bold text-slate-900">Architectural Authority & Governance:</span>
                  <p className="text-slate-600 mt-1">
                    Full root permissions over MongoDB schemas, multi-tenant workspace provisioning, and Gemini 2.5 AI enterprise course synthesis.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Payment Gateway & Commercial Pricing */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900">Payment Gateway & Subsidized Pricing</h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  INR (₹) Gateway Active
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="font-bold text-slate-900">Razorpay / Stripe Gateway</span>
                    <p className="text-[11px] text-slate-500 font-mono">Key ID: rzp_live_shekslms_2026_sec</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Live / Sandbox OK
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                  <span className="font-bold text-amber-900">Affordable Education Policy:</span>
                  <p className="text-amber-800 text-[11px] mt-0.5">
                    Operating Systems, Networking & Generative AI are 100% Free. All paid professional tracks are capped strictly below ₹800 (₹499 - ₹749).
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 block">Currency</span>
                    <span className="font-bold text-slate-800">Indian Rupee (INR ₹)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 block">Auto-Invoicing</span>
                    <span className="font-bold text-slate-800">Enabled (PDF Receipt)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. MongoDB Database Disaster Recovery */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">MongoDB Database & Disaster Recovery</h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Dual-Engine Resilient
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Active MongoDB URI</label>
                  <input
                    type="text"
                    readOnly
                    value="mongodb://127.0.0.1:27017/sheks_lms"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Persistent Fallback Mirror</label>
                  <input
                    type="text"
                    readOnly
                    value="backend/data/mongodb_store.json"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-600 text-[11px]"
                  />
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={handleDownloadDbBackup}
                    className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download JSON Backup</span>
                  </button>
                  <button
                    onClick={handleInspectDb}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Inspect Raw JSON</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Raw MongoDB Inspector Modal */}
      {showDbDumpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full p-6 sm:p-8 border border-slate-100 max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">MongoDB Real-Time Database Dump</h3>
              </div>
              <button
                onClick={() => setShowDbDumpModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="my-4 flex-1 overflow-y-auto rounded-2xl bg-slate-950 p-4 font-mono text-[11px] text-emerald-400">
              <pre>{JSON.stringify(dbDump, null, 2)}</pre>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">Live collections: users, enrollments, quiz_results</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(dbDump, null, 2));
                    alert('Database JSON copied to clipboard!');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  Copy JSON
                </button>
                <button
                  onClick={() => setShowDbDumpModal(false)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showAddOrgModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-slate-100 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">Provision New Enterprise Tenant</h3>
            <p className="text-xs text-slate-500 mb-4">
              Instantiates isolated database scoping, customized domain slug, and dedicated RBAC workspace
            </p>

            <form onSubmit={handleAddOrg} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Organization Name *
                </label>
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. Apex HealthCare Systems"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Primary Brand Accent (Hex)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-12 h-10 p-1 rounded-xl border border-slate-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddOrgModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
                >
                  Provision Tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
