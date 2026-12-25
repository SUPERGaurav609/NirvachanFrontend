import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function ManagePollingBooths() {
  const [booths, setBooths] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [centers, setCenters] = useState([]);
  const [form, setForm] = useState({ name: '', code: '', district: '', panchayat: '', pollingCenter: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async () => {
    setLoading(true);
    try {
      const [bRes, dRes, pRes, cRes] = await Promise.all([
        api.get('/admin/polling-booths'),
        api.get('/admin/districts'),
        api.get('/admin/panchayats'),
        api.get('/admin/polling-centers'),
      ]);
      setBooths(bRes.data);
      setDistricts(dRes.data);
      setPanchayats(pRes.data);
      setCenters(cRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredPanchayats = form.district ? panchayats.filter((p) => p.district?._id === form.district) : panchayats;
  const filteredCenters = form.panchayat ? centers.filter((c) => c.panchayat?._id === form.panchayat) : centers;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/polling-booths/${editingId}`, form);
      } else {
        await api.post('/admin/polling-booths', form);
      }
      setForm({ name: '', code: '', district: '', panchayat: '', pollingCenter: '' });
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (b) => {
    setEditingId(b._id);
    setForm({
      name: b.name,
      code: b.code || '',
      district: b.district?._id || '',
      panchayat: b.panchayat?._id || '',
      pollingCenter: b.pollingCenter?._id || '',
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this Polling Booth?')) return;
    await api.delete(`/admin/polling-booths/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">मतदान स्थल प्रबंधन (Manage Polling Booths)</h1>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">
          {editingId ? 'मतदान स्थल संपादित करें' : 'नया मतदान स्थल जोड़ें (Add Polling Booth)'}
        </h2>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <select
            required
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value, panchayat: '', pollingCenter: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">जिला चुनें *</option>
            {districts.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select
            required
            value={form.panchayat}
            onChange={(e) => setForm({ ...form, panchayat: e.target.value, pollingCenter: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">ग्राम पंचायत चुनें *</option>
            {filteredPanchayats.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <select
            required
            value={form.pollingCenter}
            onChange={(e) => setForm({ ...form, pollingCenter: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">मतदान केन्द्र चुनें *</option>
            {filteredCenters.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <input
            type="text"
            required
            placeholder="मतदान स्थल का नाम *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          />
          <input
            type="text"
            placeholder="कोड (e.g. 242)"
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
            {editingId ? 'अपडेट करें' : 'मतदान स्थल जोड़ें'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ name: '', code: '', district: '', panchayat: '', pollingCenter: '' }); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg cursor-pointer"
            >
              रद्द करें
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <Loader text="Loading polling booths..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 w-16">क्र०</th>
                  <th className="px-4 py-3">मतदान स्थल</th>
                  <th className="px-4 py-3">कोड</th>
                  <th className="px-4 py-3">मतदान केन्द्र</th>
                  <th className="px-4 py-3">ग्राम पंचायत</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {booths.slice((page - 1) * pageSize, page * pageSize).map((b, idx) => (
                  <tr key={b._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{b.name}</td>
                    <td className="px-4 py-3 text-slate-600">{b.code || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{b.pollingCenter?.name || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{b.panchayat?.name || '-'}</td>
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
            <Pagination currentPage={page} totalItems={booths.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
