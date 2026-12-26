import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function ManageGramPanchayats() {
  const [gps, setGps] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [form, setForm] = useState({ name: '', code: '', district: '', panchayat: '', block: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async () => {
    setLoading(true);
    try {
      const [gRes, dRes, pRes, bRes] = await Promise.all([
        api.get('/admin/gram-panchayats'),
        api.get('/admin/districts'),
        api.get('/admin/panchayats'),
        api.get('/admin/blocks'),
      ]);
      setGps(gRes.data);
      setDistricts(dRes.data);
      setPanchayats(pRes.data);
      setBlocks(bRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredTahsils = form.district ? panchayats.filter((p) => p.district?._id === form.district) : panchayats;
  const filteredBlocks = form.panchayat
    ? blocks.filter((b) => b.panchayat?._id === form.panchayat)
    : form.district
    ? blocks.filter((b) => b.district?._id === form.district)
    : blocks;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/gram-panchayats/${editingId}`, form);
      } else {
        await api.post('/admin/gram-panchayats', form);
      }
      setForm({ name: '', code: '', district: '', panchayat: '', block: '' });
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (g) => {
    setEditingId(g._id);
    setForm({
      name: g.name,
      code: g.code || '',
      district: g.district?._id || '',
      panchayat: g.panchayat?._id || '',
      block: g.block?._id || '',
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this Gram Panchayat?')) return;
    await api.delete(`/admin/gram-panchayats/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">ग्राम पंचायत प्रबंधन (Manage Gram Panchayat)</h1>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">
          {editingId ? 'ग्राम पंचायत संपादित करें' : 'नई ग्राम पंचायत जोड़ें (Add Gram Panchayat)'}
        </h2>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <select
            required
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value, panchayat: '', block: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">जिला चुनें *</option>
            {districts.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select
            value={form.panchayat}
            onChange={(e) => setForm({ ...form, panchayat: e.target.value, block: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">तहसील चुनें</option>
            {filteredTahsils.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <select
            required
            value={form.block}
            onChange={(e) => setForm({ ...form, block: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">विकास खण्ड चुनें *</option>
            {filteredBlocks.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
          <input
            type="text"
            required
            placeholder="ग्राम पंचायत का नाम *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          />
          <input
            type="text"
            placeholder="कोड (e.g. GP-01)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-orange-500 to-emerald-600 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'अपडेट करें' : 'ग्राम पंचायत जोड़ें'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ name: '', code: '', district: '', panchayat: '', block: '' }); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg cursor-pointer"
            >
              रद्द करें
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <Loader text="Loading Gram Panchayats..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 w-16">क्र०</th>
                  <th className="px-4 py-3">ग्राम पंचायत</th>
                  <th className="px-4 py-3">कोड</th>
                  <th className="px-4 py-3">विकास खण्ड</th>
                  <th className="px-4 py-3">तहसील / जिला</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gps.slice((page - 1) * pageSize, page * pageSize).map((g, idx) => (
                  <tr key={g._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{g.name}</td>
                    <td className="px-4 py-3 text-slate-600">{g.code || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{g.block?.name || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{g.panchayat?.name || '-'} / {g.district?.name || '-'}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => handleEdit(g)} className="text-indigo-600 hover:text-indigo-800 cursor-pointer">
                        <Pencil className="w-4 h-4 inline" />
                      </button>
                      <button onClick={() => handleDelete(g._id)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={page} totalItems={gps.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
