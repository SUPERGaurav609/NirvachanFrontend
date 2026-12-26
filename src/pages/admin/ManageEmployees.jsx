import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { UserPlus, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function ManageEmployees() {
  const [employees, setEmployees] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    district: '',
    panchayat: '',
    employeeCode: '',
    signature: '',
    isActive: true,
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async () => {
    setLoading(true);
    try {
      const [eRes, dRes, pRes] = await Promise.all([
        api.get('/admin/employees'),
        api.get('/admin/districts'),
        api.get('/admin/panchayats'),
      ]);
      setEmployees(eRes.data);
      setDistricts(dRes.data);
      setPanchayats(pRes.data);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/employees/${editingId}`, form);
      } else {
        await api.post('/admin/employees', form);
      }
      setForm({
        name: '',
        email: '',
        phone: '',
        district: '',
        panchayat: '',
        employeeCode: '',
        signature: '',
        isActive: true,
      });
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

  const handleEdit = (emp) => {
    setEditingId(emp._id);
    setForm({
      name: emp.name,
      email: emp.email,
      phone: emp.phone || '',
      district: emp.district?._id || '',
      panchayat: emp.panchayat?._id || '',
      employeeCode: emp.employeeCode || '',
      signature: emp.signature || '',
      isActive: emp.isActive,
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this Panchayat Employee?')) return;
    await api.delete(`/admin/employees/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Manage Tahsil Employees</h1>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">
          {editingId ? 'Edit Tahsil Employee' : 'Create New Tahsil Employee'}
        </h2>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            required
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value, panchayat: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select District *</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            required
            value={form.panchayat}
            onChange={(e) => setForm({ ...form, panchayat: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Tahsil *</option>
            {filteredPanchayats.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Employee Code (auto if empty)"
            value={form.employeeCode}
            onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <label className="flex items-center gap-2 text-sm text-slate-700 px-2">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-slate-300"
            />
            Active Account
          </label>
          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                तहसील हस्ताक्षर अपलोड (Upload Signature Image)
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
            <UserPlus className="w-4 h-4" />
            {editingId ? 'Update Employee' : 'Create Employee'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({
                  name: '',
                  email: '',
                  password: '',
                  phone: '',
                  district: '',
                  panchayat: '',
                  employeeCode: '',
                  isActive: true,
                });
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <Loader text="Loading employees..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 w-16">S.No.</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Password</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">District / Tahsil</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.slice((page - 1) * pageSize, page * pageSize).map((emp, idx) => (
              <tr key={emp._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{emp.name}</p>
                  <p className="text-xs text-slate-500">{emp.email}</p>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-700">{emp.password}</td>
                <td className="px-4 py-3 text-slate-600">{emp.employeeCode}</td>
                <td className="px-4 py-3 text-slate-600">
                  {emp.district?.name} / {emp.panchayat?.name}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      emp.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {emp.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => handleEdit(emp)} className="text-indigo-600 hover:text-indigo-800 cursor-pointer">
                    <Pencil className="w-4 h-4 inline" />
                  </button>
                  <button onClick={() => handleDelete(emp._id)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination currentPage={page} totalItems={employees.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
