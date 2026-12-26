import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function ManageBlocks() {
  const [blocks, setBlocks] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [form, setForm] = useState({ name: '', code: '', district: '', panchayat: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async () => {
    setLoading(true);
    try {
      const [bRes, dRes, pRes] = await Promise.all([
        api.get('/admin/blocks'),
        api.get('/admin/districts'),
        api.get('/admin/panchayats'),
      ]);
      setBlocks(bRes.data);
      setDistricts(dRes.data);
      setPanchayats(pRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredPanchayats = form.district ? panchayats.filter((p) => p.district?._id === form.district) : panchayats;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/blocks/${editingId}`, form);
      } else {
        await api.post('/admin/blocks', form);
      }
      setForm({ name: '', code: '', district: '', panchayat: '' });
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (b) => {
    setEditingId(b._id);
    setForm({ name: b.name, code: b.code || '', district: b.district?._id || '', panchayat: b.panchayat?._id || '' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this Vikas Khand (Block)?')) return;
    await api.delete(`/admin/blocks/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">विकास खण्ड प्रबंधन (Manage Vikas Khand / Block)</h1>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">
          {editingId ? 'विकास खण्ड संपादित करें (Edit Block)' : 'नया विकास खण्ड जोड़ें (Add New Block)'}
        </h2>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <select
            required
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value, panchayat: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">जिला चुनें (Select District) *</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
          <select
            required
            value={form.panchayat}
            onChange={(e) => setForm({ ...form, panchayat: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">तहसील चुनें (Select Tahsil) *</option>
            {filteredPanchayats.map((p) => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="विकास खण्ड का नाम (Block Name) *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
          />
          <input
            type="text"
            placeholder="कोड (Code e.g. 10)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-orange-500 to-emerald-600 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'अपडेट करें' : 'विकास खण्ड जोड़ें'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ name: '', code: '', district: '' }); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg cursor-pointer"
            >
              रद्द करें
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <Loader text="Loading blocks..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 w-16">क्र०</th>
                  <th className="px-4 py-3">विकास खण्ड (Block)</th>
                  <th className="px-4 py-3">कोड</th>
                  <th className="px-4 py-3">तहसील (Tahsil)</th>
                  <th className="px-4 py-3">जिला (District)</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {blocks.slice((page - 1) * pageSize, page * pageSize).map((b, idx) => (
                  <tr key={b._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{b.name}</td>
                    <td className="px-4 py-3 text-slate-600">{b.code || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{b.panchayat?.name || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{b.district?.name || '-'}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => handleEdit(b)} className="text-indigo-600 hover:text-indigo-800 cursor-pointer">
                        <Pencil className="w-4 h-4 inline" />
                      </button>
                      <button onClick={() => handleDelete(b._id)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={page} totalItems={blocks.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
