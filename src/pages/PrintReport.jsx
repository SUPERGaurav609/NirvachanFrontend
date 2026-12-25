import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Printer, Download, FileText } from 'lucide-react';
import Loader from '../components/Loader';

export default function PrintReport() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const [masters, setMasters] = useState({
    districts: [],
    blocks: [],
    panchayats: [],
    pollingCenters: [],
    pollingBooths: [],
    wards: [],
    villages: [],
  });

  const [filters, setFilters] = useState({
    district: '',
    block: '',
    panchayat: '',
    pollingCenter: '',
    pollingBooth: '',
    ward: '',
    village: '',
  });

  useEffect(() => {
    const loadMasters = async () => {
      if (isAdmin) {
        const [d, b, p, pc, pb, w, v] = await Promise.all([
          api.get('/admin/districts'),
          api.get('/admin/blocks'),
          api.get('/admin/panchayats'),
          api.get('/admin/polling-centers'),
          api.get('/admin/polling-booths'),
          api.get('/admin/wards'),
          api.get('/admin/villages'),
        ]);
        setMasters({
          districts: d.data,
          blocks: b.data,
          panchayats: p.data,
          pollingCenters: pc.data,
          pollingBooths: pb.data,
          wards: w.data,
          villages: v.data,
        });
      } else {
        const res = await api.get('/panchayat/masters');
        setMasters({
          districts: user?.district ? [user.district] : [],
          blocks: res.data.blocks,
          panchayats: user?.panchayat ? [user.panchayat] : [],
          pollingCenters: res.data.pollingCenters,
          pollingBooths: res.data.pollingBooths,
          wards: res.data.wards,
          villages: res.data.villages,
        });
      }
    };
    loadMasters();
  }, [isAdmin, user]);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.append(k, v);
      });
      const endpoint = isAdmin ? '/admin/nirvachan-data' : '/panchayat/nirvachan-data';
      const res = await api.get(`${endpoint}?${params.toString()}`);
      setRecords(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [filters]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ['S.No', 'District', 'Block', 'Gram Panchayat', 'House No', 'Voter Name', 'Relative Name', 'Age', 'Gender', 'Action', 'Status'];
    const rows = records.map((r, i) => [
      i + 1,
      r.district?.name || '',
      r.block?.name || '',
      r.panchayat?.name || '',
      r.houseNumber || '',
      r.voterName,
      r.relativeName || '',
      r.age,
      r.gender,
      r.actionType,
      r.status,
    ]);
    const csvContent = [headers, ...rows].map((e) => e.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nirvachan-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h1 className="text-xl font-bold text-slate-800">राजस्व निर्वाचन आयोग उत्तर प्रदेश — प्रिंट एवं रिपोर्ट</h1>
        <p className="text-sm text-slate-500">Filter by location hierarchy, print preview, or export CSV / PDF</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {isAdmin && (
            <select
              value={filters.district}
              onChange={(e) => setFilters({ ...filters, district: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
            >
              <option value="">जिला चुनें (All Districts)</option>
              {masters.districts.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          )}
          <select
            value={filters.block}
            onChange={(e) => setFilters({ ...filters, block: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">विकास खण्ड चुनें (All Blocks)</option>
            {masters.blocks.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
          {isAdmin && (
            <select
              value={filters.panchayat}
              onChange={(e) => setFilters({ ...filters, panchayat: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
            >
              <option value="">ग्राम पंचायत चुनें (All Panchayats)</option>
              {masters.panchayats.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          )}
          <select
            value={filters.pollingCenter}
            onChange={(e) => setFilters({ ...filters, pollingCenter: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">मतदान केन्द्र चुनें (All Centers)</option>
            {masters.pollingCenters.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select
            value={filters.pollingBooth}
            onChange={(e) => setFilters({ ...filters, pollingBooth: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">मतदान स्थल चुनें (All Booths)</option>
            {masters.pollingBooths.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
          <select
            value={filters.ward}
            onChange={(e) => setFilters({ ...filters, ward: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">वार्ड नं० चुनें (All Wards)</option>
            {masters.wards.map((w) => <option key={w._id} value={w._id}>वार्ड {w.wardNumber}</option>)}
          </select>
          <select
            value={filters.village}
            onChange={(e) => setFilters({ ...filters, village: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">सम्मिलित राजस्व ग्राम चुनें (All Villages)</option>
            {masters.villages.map((v) => <option key={v._id} value={v._id}>{v.name}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 text-sm font-semibold rounded-lg border border-amber-300 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            प्रिंट देखें (Print)
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-sm font-semibold rounded-lg border border-emerald-300 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export (Excel / CSV)
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-100 hover:bg-sky-200 text-sky-900 text-sm font-semibold rounded-lg border border-sky-300 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
        </div>
      </div>

      {/* Printable Report Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="hidden print:block p-4 text-center border-b">
          <h2 className="text-lg font-bold">राजस्व निर्वाचन आयोग उत्तर प्रदेश — मतदाता सूची</h2>
        </div>
        {loading ? (
          <Loader text="Loading report..." />
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-3 py-3">क्र०</th>
                <th className="px-3 py-3">जिला</th>
                <th className="px-3 py-3">विकास खण्ड</th>
                <th className="px-3 py-3">ग्राम पंचायत</th>
                <th className="px-3 py-3">मकान नं०</th>
                <th className="px-3 py-3">निर्वाचक का नाम</th>
                <th className="px-3 py-3">पिता/पति/माता का नाम</th>
                <th className="px-3 py-3">आयु</th>
                <th className="px-3 py-3">लिंग</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                    No records found.
                  </td>
                </tr>
              )}
              {records.map((r, idx) => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                  <td className="px-3 py-2.5">{r.district?.name || '-'}</td>
                  <td className="px-3 py-2.5">{r.block?.name || '-'}</td>
                  <td className="px-3 py-2.5">{r.panchayat?.name || '-'}</td>
                  <td className="px-3 py-2.5">{r.houseNumber || '-'}</td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{r.voterName}</td>
                  <td className="px-3 py-2.5">{r.relativeName || '-'}</td>
                  <td className="px-3 py-2.5">{r.age}</td>
                  <td className="px-3 py-2.5">{r.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
