import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function AllData() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [filters, setFilters] = useState({ village: '', actionType: '', status: '', search: '' });

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.append(k, v);
      });
      const [dRes, vRes] = await Promise.all([
        api.get(`/panchayat/nirvachan-data?${params.toString()}`),
        api.get('/panchayat/villages'),
      ]);
      setRecords(dRes.data);
      setVillages(vRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    load();
  }, [filters.village, filters.actionType, filters.status]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this pending record?')) return;
    await api.delete(`/panchayat/nirvachan-data/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">All Nirvachan Data</h1>
        <p className="text-sm text-slate-500">All voter records submitted for {user?.panchayat?.name}</p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
          value={filters.village}
          onChange={(e) => setFilters({ ...filters, village: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
        >
          <option value="">All Villages</option>
          {villages.map((v) => (
            <option key={v._id} value={v._id}>
              {v.name}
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
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Village</th>
              <th className="px-4 py-3">Added By</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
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
                <td className="px-4 py-3 text-slate-600">{r.village?.name || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{r.addedBy?.name}</td>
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
                <td className="px-4 py-3 text-right">
                  {r.status === 'PENDING' && r.addedBy?._id === user?._id && (
                    <button
                      onClick={() => handleDelete(r._id)}
                      className="text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  )}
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
