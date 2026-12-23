import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FileUp, FileText } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function BulkUpload() {
  const [uploads, setUploads] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [villages, setVillages] = useState([]);
  const [district, setDistrict] = useState('');
  const [panchayat, setPanchayat] = useState('');
  const [village, setVillage] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async () => {
    setLoading(true);
    try {
      const [uRes, dRes, pRes, vRes] = await Promise.all([
        api.get('/admin/bulk-uploads'),
        api.get('/admin/districts'),
        api.get('/admin/panchayats'),
        api.get('/admin/villages'),
      ]);
      setUploads(uRes.data);
      setDistricts(dRes.data);
      setPanchayats(pRes.data);
      setVillages(vRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredPanchayats = district ? panchayats.filter((p) => p.district?._id === district) : panchayats;
  const filteredVillages = panchayat ? villages.filter((v) => v.panchayat?._id === panchayat) : villages;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please select a PDF file');
    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('pdf', file);
      if (district) formData.append('district', district);
      if (panchayat) formData.append('panchayat', panchayat);
      if (village) formData.append('village', village);

      await api.post('/admin/bulk-uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFile(null);
      e.target.reset();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Manage Bulk Upload (PDF)</h1>

      <form onSubmit={handleUpload} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">Upload Electoral Roll / Nirvachan PDF</h2>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <select
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setPanchayat('');
              setVillage('');
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">Select District (Optional)</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={panchayat}
            onChange={(e) => {
              setPanchayat(e.target.value);
              setVillage('');
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">Select Panchayat (Optional)</option>
            {filteredPanchayats.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">Select Village (Optional)</option>
            {filteredVillages.map((v) => (
              <option key={v._id} value={v._id}>
                {v.name}
              </option>
            ))}
          </select>

          <input
            type="file"
            accept="application/pdf"
            required
            onChange={(e) => setFile(e.target.files[0])}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-medium"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          <FileUp className="w-4 h-4" />
          {uploading ? 'Uploading & Parsing PDF...' : 'Upload PDF'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <Loader text="Loading uploaded PDFs..." />
        ) : (
          <>
            <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 w-16">S.No.</th>
              <th className="px-4 py-3">File Name</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Pages</th>
              <th className="px-4 py-3">Uploaded By</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {uploads.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  No PDFs uploaded yet.
                </td>
              </tr>
            )}
            {uploads.slice((page - 1) * pageSize, page * pageSize).map((u, idx) => (
              <tr key={u._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{(page - 1) * pageSize + idx + 1}</td>
                <td className="px-4 py-3 font-medium text-slate-800 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{u.originalName}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {[u.district?.name, u.panchayat?.name, u.village?.name].filter(Boolean).join(' / ') || 'All'}
                </td>
                <td className="px-4 py-3 text-slate-600">{u.extractedPages}</td>
                <td className="px-4 py-3 text-slate-600">{u.uploadedBy?.name}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination currentPage={page} totalItems={uploads.length} pageSize={pageSize} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
