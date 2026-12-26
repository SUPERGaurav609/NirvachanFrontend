import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function ManageVillages() {
  const [villages, setVillages] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [gramPanchayats, setGramPanchayats] = useState([]);
  const [form, setForm] = useState({ name: '', code: '', district: '', panchayat: '', block: '', gramPanchayat: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async () => {
    setLoading(true);
    try {
      const [vRes, dRes, pRes, bRes, gRes] = await Promise.all([
        api.get('/admin/villages'),
        api.get('/admin/districts'),
        api.get('/admin/panchayats'),
        api.get('/admin/blocks'),
        api.get('/admin/gram-panchayats'),
      ]);
      setVillages(vRes.data);
      setDistricts(dRes.data);
      setPanchayats(pRes.data);
      setBlocks(bRes.data);
      setGramPanchayats(gRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredPanchayats = form.district
    ? panchayats.filter((p) => p.district?._id === form.district)
    : panchayats;
  const filteredBlocks = form.panchayat
    ? blocks.filter((b) => b.panchayat?._id === form.panchayat)
    : form.district
    ? blocks.filter((b) => b.district?._id === form.district)
    : blocks;
  const filteredGPs = form.block
    ? gramPanchayats.filter((g) => g.block?._id === form.block)
    : gramPanchayats;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/villages/${editingId}`, form);
      } else {
        await api.post('/admin/villages', form);
      }
      setForm({ name: '', code: '', district: '', panchayat: '', block: '', gramPanchayat: '' });
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (v) => {
    setEditingId(v._id);
    setForm({
      name: v.name,
      code: v.code || '',
      district: v.district?._id || '',
      panchayat: v.panchayat?._id || '',
      block: v.block?._id || '',
      gramPanchayat: v.gramPanchayat?._id || '',
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this village?')) return;
    await api.delete(`/admin/villages/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Manage Village</h1>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">{editingId ? 'Edit Village' : 'Add New Village'}</h2>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <select
            required
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value, panchayat: '', block: '', gramPanchayat: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">जिला चुनें (Select District) *</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            required
            value={form.panchayat}
            onChange={(e) => setForm({ ...form, panchayat: e.target.value, block: '', gramPanchayat: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">तहसील चुनें (Select Tahsil) *</option>
            {filteredPanchayats.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            value={form.block}
            onChange={(e) => setForm({ ...form, block: e.target.value, gramPanchayat: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">विकास खण्ड चुनें (Select Block)</option>
            {filteredBlocks.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            value={form.gramPanchayat}
            onChange={(e) => setForm({ ...form, gramPanchayat: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">ग्राम पंचायत चुनें (Select Gram Panchayat)</option>
            {filteredGPs.map((g) => (
              <option key={g._id} value={g._id}>
                {g.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Village Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            placeholder="Code (e.g. V-01)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'Update Village' : 'Add Village'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ name: '', code: '', district: '', panchayat: '', block: '', gramPanchayat: '' });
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
          <Loader text="Loading villages..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 w-16">S.No.</th>
              <th className="px-4 py-3">Village Name</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Gram Panchayat</th>
              <th className="px-4 py-3">Tahsil / District</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {villages.slice((page - 1) * pageSize, page * pageSize).map((v, idx) => (
              <tr key={v._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{v.name}</td>
                <td className="px-4 py-3 text-slate-600">{v.code || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{v.gramPanchayat?.name || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{v.panchayat?.name || '-'} / {v.district?.name || '-'}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => handleEdit(v)} className="text-indigo-600 hover:text-indigo-800 cursor-pointer">
                    <Pencil className="w-4 h-4 inline" />
                  </button>
                  <button onClick={() => handleDelete(v._id)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination currentPage={page} totalItems={villages.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
