import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { MapPin, Building2, Home, Users, Database, UserPlus, UserMinus, Clock } from 'lucide-react';
import Loader from '../../components/Loader';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;

  const stats = data?.stats || {};
  const cards = [
    { label: 'Total Districts', value: stats.totalDistricts || 0, icon: MapPin, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Panchayats', value: stats.totalPanchayats || 0, icon: Building2, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Villages', value: stats.totalVillages || 0, icon: Home, color: 'bg-violet-50 text-violet-600' },
    { label: 'Panchayat Employees', value: stats.totalEmployees || 0, icon: Users, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Nirvachan Data', value: stats.totalRecords || 0, icon: Database, color: 'bg-slate-100 text-slate-700' },
    { label: 'New Record', value: stats.newAddCount || 0, icon: UserPlus, color: 'bg-green-50 text-green-600' },
    { label: 'Deletion / Sanshodhan', value: (stats.marriedRemoveCount || 0) + (stats.dieRemoveCount || 0), icon: UserMinus, color: 'bg-rose-50 text-rose-600' },
    { label: 'Pending Review', value: stats.pendingCount || 0, icon: Clock, color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">Overview of districts, panchayats, employees, and Nirvachan data</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 flex items-center gap-2.5 sm:gap-4 shadow-sm">
              <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 ${c.color}`}>
                <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">{c.label}</p>
                <p className="text-lg sm:text-2xl font-bold text-slate-800">{c.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">Recent Entries by Panchayat Employees</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 w-16">S.No.</th>
                <th className="px-4 py-3">Voter Name</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Panchayat / Village</th>
                <th className="px-4 py-3">Added By (Employee)</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.recentRecords?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    No records added yet.
                  </td>
                </tr>
              )}
              {data?.recentRecords?.map((rec, idx) => (
                <tr key={rec._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{rec.voterName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        rec.actionType === 'NEW_ADD'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {rec.actionType === 'NEW_ADD'
                        ? 'New Record'
                        : rec.actionType === 'MARRIED_REMOVE'
                        ? 'Deletion'
                        : 'Sanshodhan'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {rec.panchayat?.name} {rec.village?.name ? `/ ${rec.village.name}` : ''}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {rec.addedBy?.name} ({rec.addedBy?.employeeCode || 'EMP'})
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        rec.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : rec.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {rec.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
