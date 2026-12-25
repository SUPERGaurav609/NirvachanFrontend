import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Check, X, Trash2, Search } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function ManagePanchayatData() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [filters, setFilters] = useState({
    panchayat: '',
    addedBy: '',
    actionType: '',
    status: '',
    search: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.append(k, v);
      });
      const [dRes, eRes, pRes] = await Promise.all([
        api.get(`/admin/nirvachan-data?${params.toString()}`),
        api.get('/admin/employees'),
        api.get('/admin/panchayats'),
      ]);
      setRecords(dRes.data);
      setEmployees(eRes.data);
      setPanchayats(pRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    load();
  }, [filters.panchayat, filters.addedBy, filters.actionType, filters.status]);

  const handleStatus = async (id, status) => {
    await api.put(`/admin/nirvachan-data/${id}`, { status });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    await api.delete(`/admin/nirvachan-data/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Manage Data Added By Panchayat</h1>
        <p className="text-sm text-slate-500">
          Track which Panchayat employee added or removed each voter record, and approve or reject entries
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search voter / EPIC..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          />
        </div>

        <select
          value={filters.panchayat}
          onChange={(e) => setFilters({ ...filters, panchayat: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
        >
          <option value="">All Panchayats</option>
          {panchayats.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={filters.addedBy}
          onChange={(e) => setFilters({ ...filters, addedBy: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
        >
          <option value="">All Employees</option>
          {employees.map((emp) => (
            <option key={emp._id} value={emp._id}>
              {emp.name} ({emp.employeeCode})
            </option>
          ))}
        </select>

        <select
          value={filters.actionType}
          onChange={(e) => setFilters({ ...filters, actionType: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
        >
          <option value="">All Action Types</option>
          <option value="NEW_ADD">New Record</option>
          <option value="MARRIED_REMOVE">Deletion</option>
          <option value="DIE_REMOVE">Sanshodhan</option>
        </select>

        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
        >
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <Loader text="Loading Nirvachan data..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 w-16">S.No.</th>
              <th className="px-4 py-3">Voter Details</th>
              <th className="px-4 py-3">Action Type</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Added By (Employee)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No records found.
                </td>
              </tr>
            )}
            {records.slice((page - 1) * pageSize, page * pageSize).map((r, idx) => (
              <tr key={r._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-800">{r.voterName}</p>
                  <p className="text-xs text-slate-500">
                    {r.relationType}: {r.relativeName || '-'} • Age: {r.age} • EPIC: {r.epicNumber || 'N/A'}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.actionType === 'NEW_ADD'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {r.actionType === 'NEW_ADD'
                      ? 'New Record'
                      : r.actionType === 'MARRIED_REMOVE'
                      ? 'Deletion'
                      : 'Sanshodhan'}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {r.panchayat?.name}
                  {r.village?.name ? ` / ${r.village.name}` : ''}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{r.addedBy?.name}</p>
                  <p className="text-xs text-slate-500">{r.addedBy?.employeeCode}</p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : r.status === 'REJECTED'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    title="Approve"
                    onClick={() => handleStatus(r._id, 'APPROVED')}
                    className="p-1.5 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    title="Reject"
                    onClick={() => handleStatus(r._id, 'REJECTED')}
                    className="p-1.5 rounded-md bg-amber-50 text-amber-600 hover:bg-amber-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    title="Delete"
                    onClick={() => handleDelete(r._id)}
                    className="p-1.5 rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination currentPage={page} totalItems={records.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
