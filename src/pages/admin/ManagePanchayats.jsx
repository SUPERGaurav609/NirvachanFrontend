import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function ManagePanchayats() {
  const [panchayats, setPanchayats] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [form, setForm] = useState({ name: '', code: '', district: '', signature: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, dRes] = await Promise.all([api.get('/admin/panchayats'), api.get('/admin/districts')]);
      setPanchayats(pRes.data);
      setDistricts(dRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/panchayats/${editingId}`, form);
      } else {
        await api.post('/admin/panchayats', form);
      }
      setForm({ name: '', code: '', district: '', signature: '' });
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, signature: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({ name: p.name, code: p.code || '', district: p.district?._id || '', signature: p.signature || '' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this panchayat?')) return;
    await api.delete(`/admin/panchayats/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">तहसील प्रबंधन (Manage Tahsil)</h1>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">{editingId ? 'तहसील संपादित करें (Edit Tahsil)' : 'नई तहसील जोड़ें (Add New Tahsil)'}</h2>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select
            required
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select District *</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="तहसील का नाम (Tahsil Name) *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            placeholder="Code (e.g. BKT-01)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="sm:col-span-3 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                तहसील हस्ताक्षर अपलोड करें (Upload Tahsil Signature)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleSignatureUpload}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-orange-50 file:text-orange-700 file:font-medium"
              />
            </div>
            {form.signature && (
              <div className="p-1.5 border border-slate-200 rounded-lg bg-slate-50">
                <img src={form.signature} alt="Signature" className="h-10 object-contain" />
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'तहसील अपडेट करें' : 'तहसील जोड़ें'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ name: '', code: '', district: '', signature: '' });
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <Loader text="Loading panchayats..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 w-16">S.No.</th>
              <th className="px-4 py-3">तहसील (Tahsil Name)</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">District</th>
              <th className="px-4 py-3">Signature</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {panchayats.slice((page - 1) * pageSize, page * pageSize).map((p, idx) => (
              <tr key={p._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                <td className="px-4 py-3 text-slate-600">{p.code || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{p.district?.name || '-'}</td>
                <td className="px-4 py-3">
                  {p.signature ? (
                    <img src={p.signature} alt="Sign" className="h-8 object-contain" />
                  ) : (
                    <span className="text-xs text-slate-400">-</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => handleEdit(p)} className="text-indigo-600 hover:text-indigo-800 cursor-pointer">
                    <Pencil className="w-4 h-4 inline" />
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination currentPage={page} totalItems={panchayats.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
