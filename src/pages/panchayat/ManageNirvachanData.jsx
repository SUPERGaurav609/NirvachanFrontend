import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { UserPlus, Trash2, FileEdit, CheckCircle2 } from 'lucide-react';

export default function ManageNirvachanData() {
  const [masters, setMasters] = useState({
    blocks: [],
    gramPanchayats: [],
    pollingCenters: [],
    pollingBooths: [],
    wards: [],
    villages: [],
  });
  const [actionType, setActionType] = useState('NEW_ADD');
  const [form, setForm] = useState({
    voterName: '',
    relativeName: '',
    relationType: 'Father',
    age: 18,
    gender: 'Male',
    epicNumber: '',
    houseNumber: '',
    mobile: '',
    block: '',
    gramPanchayat: '',
    pollingCenter: '',
    pollingBooth: '',
    ward: '',
    attachedWard: '',
    village: '',
    remarks: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/panchayat/masters').then((res) => setMasters(res.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);
    try {
      await api.post('/panchayat/nirvachan-data', { ...form, actionType });
      setMessage('Nirvachan record submitted successfully!');
      setForm({
        voterName: '',
        relativeName: '',
        relationType: 'Father',
        age: 18,
        gender: 'Male',
        epicNumber: '',
        houseNumber: '',
        mobile: '',
        village: '',
        remarks: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { id: 'NEW_ADD', label: 'New Record (नया रिकॉर्ड)', icon: UserPlus, color: 'text-emerald-600' },
    { id: 'MARRIED_REMOVE', label: 'Deletion (विलोपन)', icon: Trash2, color: 'text-rose-600' },
    { id: 'DIE_REMOVE', label: 'Sanshodhan (संशोधन)', icon: FileEdit, color: 'text-amber-600' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Manage Nirvachan Data</h1>
        <p className="text-sm text-slate-500">Add new voters or submit removal requests for married / deceased persons</p>
      </div>

      {/* Action Type Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = actionType === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActionType(t.id);
                setMessage('');
                setError('');
              }}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-50 border-indigo-500 shadow-sm'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-5 h-5 ${t.color}`} />
              <span className="font-semibold text-sm text-slate-800">{t.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        {message && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{message}</span>
          </div>
        )}
        {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">विकास खण्ड (Block)</label>
            <select
              value={form.block}
              onChange={(e) => setForm({ ...form, block: e.target.value, gramPanchayat: '', village: '' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">विकास खण्ड चुनें</option>
              {masters.blocks.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">ग्राम पंचायत (Gram Panchayat)</label>
            <select
              value={form.gramPanchayat}
              onChange={(e) => setForm({ ...form, gramPanchayat: e.target.value, village: '' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">ग्राम पंचायत चुनें</option>
              {(masters.gramPanchayats || [])
                .filter((g) => !form.block || g.block === form.block || g.block?._id === form.block)
                .map((g) => (
                  <option key={g._id} value={g._id}>{g.name}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">मतदान केन्द्र (Polling Center)</label>
            <select
              value={form.pollingCenter}
              onChange={(e) => setForm({ ...form, pollingCenter: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">मतदान केन्द्र चुनें</option>
              {masters.pollingCenters.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">मतदान स्थल (Polling Booth)</label>
            <select
              value={form.pollingBooth}
              onChange={(e) => setForm({ ...form, pollingBooth: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">मतदान स्थल चुनें</option>
              {masters.pollingBooths.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">वार्ड नं० (Ward No.)</label>
            <select
              value={form.ward}
              onChange={(e) => setForm({ ...form, ward: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">वार्ड नं० चुनें</option>
              {masters.wards.map((w) => (
                <option key={w._id} value={w._id}>वार्ड {w.wardNumber}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">सम्बद्ध वार्ड (Attached Ward)</label>
            <input
              type="text"
              value={form.attachedWard}
              onChange={(e) => setForm({ ...form, attachedWard: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">राजस्व ग्राम (Village) *</label>
            <select
              required
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">राजस्व ग्राम चुनें</option>
              {masters.villages.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">निर्वाचक का नाम लिखें (Voter Name) *</label>
            <input
              type="text"
              required
              value={form.voterName}
              onChange={(e) => setForm({ ...form, voterName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">पिता/पति/माता का नाम लिखें (Relative Name)</label>
            <input
              type="text"
              value={form.relativeName}
              onChange={(e) => setForm({ ...form, relativeName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">मकान नं० लिखें (House No.)</label>
            <input
              type="text"
              value={form.houseNumber}
              onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">आयु चुनें (Age)</label>
            <input
              type="number"
              min={18}
              max={120}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">लिंग चुनें (Gender)</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="Male">पु० (Male)</option>
              <option value="Female">म० (Female)</option>
              <option value="Other">अन्य (Other)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          {submitting
            ? 'Submitting...'
            : `Submit ${actionType === 'NEW_ADD' ? 'New Record' : actionType === 'MARRIED_REMOVE' ? 'Deletion' : 'Sanshodhan'}`}
        </button>
      </form>
    </div>
  );
}
