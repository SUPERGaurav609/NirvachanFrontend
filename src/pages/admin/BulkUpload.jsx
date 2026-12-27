import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FileUp, FileText } from 'lucide-react';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';

export default function BulkUpload() {
  const [uploads, setUploads] = useState([]);
  const [importedRecords, setImportedRecords] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [gramPanchayats, setGramPanchayats] = useState([]);
  const [pollingCenters, setPollingCenters] = useState([]);
  const [pollingBooths, setPollingBooths] = useState([]);
  const [wards, setWards] = useState([]);
  const [villages, setVillages] = useState([]);

  const [district, setDistrict] = useState('');
  const [panchayat, setPanchayat] = useState('');
  const [block, setBlock] = useState('');
  const [gramPanchayat, setGramPanchayat] = useState('');
  const [pollingCenter, setPollingCenter] = useState('');
  const [pollingBooth, setPollingBooth] = useState('');
  const [ward, setWard] = useState('');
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
      const [uRes, dRes, pRes, bRes, gRes, pcRes, pbRes, wRes, vRes] = await Promise.all([
        api.get('/admin/bulk-uploads'),
        api.get('/admin/districts'),
        api.get('/admin/panchayats'),
        api.get('/admin/blocks'),
        api.get('/admin/gram-panchayats'),
        api.get('/admin/polling-centers'),
        api.get('/admin/polling-booths'),
        api.get('/admin/wards'),
        api.get('/admin/villages'),
      ]);
      setUploads(uRes.data);
      setDistricts(dRes.data);
      setPanchayats(pRes.data);
      setBlocks(bRes.data);
      setGramPanchayats(gRes.data);
      setPollingCenters(pcRes.data);
      setPollingBooths(pbRes.data);
      setWards(wRes.data);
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
      if (block) formData.append('block', block);
      if (gramPanchayat) formData.append('gramPanchayat', gramPanchayat);
      if (pollingCenter) formData.append('pollingCenter', pollingCenter);
      if (pollingBooth) formData.append('pollingBooth', pollingBooth);
      if (ward) formData.append('ward', ward);
      if (village) formData.append('village', village);

      const res = await api.post('/admin/bulk-uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImportedRecords(res.data?.importedRecords || []);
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
      <h1 className="text-xl font-bold text-slate-800">Manage Bulk Upload (Excel)</h1>

      <form onSubmit={handleUpload} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-700 text-sm">Upload Electoral Roll (Excel .xlsx / .xls / .csv)</h2>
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
              setBlock('');
              setVillage('');
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">तहसील चुनें (Tahsil)</option>
            {filteredPanchayats.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={block}
            onChange={(e) => {
              setBlock(e.target.value);
              setGramPanchayat('');
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">विकास खण्ड चुनें (Block)</option>
            {blocks
              .filter((b) => !panchayat || b.panchayat?._id === panchayat || b.panchayat === panchayat)
              .map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
          </select>

          <select
            value={gramPanchayat}
            onChange={(e) => setGramPanchayat(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">ग्राम पंचायत चुनें (Gram Panchayat)</option>
            {gramPanchayats
              .filter((g) => !block || g.block?._id === block || g.block === block)
              .map((g) => (
                <option key={g._id} value={g._id}>
                  {g.name}
                </option>
              ))}
          </select>

          <select
            value={pollingCenter}
            onChange={(e) => setPollingCenter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">मतदान केन्द्र चुनें (Center)</option>
            {pollingCenters.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={pollingBooth}
            onChange={(e) => setPollingBooth(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">मतदान स्थल चुनें (Booth)</option>
            {pollingBooths.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={ward}
            onChange={(e) => setWard(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">वार्ड नं० चुनें (Ward)</option>
            {wards.map((w) => (
              <option key={w._id} value={w._id}>
                वार्ड {w.wardNumber}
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
            accept=".xlsx,.xls,.csv"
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
          {uploading ? 'Uploading & Importing Data...' : 'Upload & Import'}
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
              <th className="px-4 py-3">Records Imported</th>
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
                <td className="px-4 py-3 font-medium text-emerald-700">{u.recordsImported || 0}</td>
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

      {importedRecords.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-200 bg-emerald-50/60 flex items-center justify-between">
            <h2 className="font-semibold text-emerald-800 text-sm">
              Imported Voter Records ({importedRecords.length})
            </h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-2.5">S.No.</th>
                <th className="px-4 py-2.5">House No.</th>
                <th className="px-4 py-2.5">Voter Name</th>
                <th className="px-4 py-2.5">Relative Name</th>
                <th className="px-4 py-2.5">Gender</th>
                <th className="px-4 py-2.5">Age</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {importedRecords.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-2 text-slate-500">{i + 1}</td>
                  <td className="px-4 py-2 text-slate-600">{r.houseNumber || '-'}</td>
                  <td className="px-4 py-2 font-medium text-slate-800">{r.voterName}</td>
                  <td className="px-4 py-2 text-slate-600">{r.relativeName || '-'}</td>
                  <td className="px-4 py-2 text-slate-600">{r.gender}</td>
                  <td className="px-4 py-2 text-slate-600">{r.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
