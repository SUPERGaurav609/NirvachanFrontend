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
    gramPanchayats: [],
    panchayats: [],
    pollingCenters: [],
    pollingBooths: [],
    wards: [],
    villages: [],
  });

  const [filters, setFilters] = useState({
    district: '',
    block: '',
    gramPanchayat: '',
    panchayat: '',
    pollingCenter: '',
    pollingBooth: '',
    ward: '',
    village: '',
    actionType: '',
  });

  useEffect(() => {
    const loadMasters = async () => {
      if (isAdmin) {
        const [d, b, g, p, pc, pb, w, v] = await Promise.all([
          api.get('/admin/districts'),
          api.get('/admin/blocks'),
          api.get('/admin/gram-panchayats'),
          api.get('/admin/panchayats'),
          api.get('/admin/polling-centers'),
          api.get('/admin/polling-booths'),
          api.get('/admin/wards'),
          api.get('/admin/villages'),
        ]);
        setMasters({
          districts: d.data,
          blocks: b.data,
          gramPanchayats: g.data,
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
          gramPanchayats: res.data.gramPanchayats || [],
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
      const order = { NEW_ADD: 1, DIE_REMOVE: 2, MARRIED_REMOVE: 3 };
      const sorted = [...res.data].sort((a, b) => (order[a.actionType] || 99) - (order[b.actionType] || 99));
      setRecords(sorted);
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
    const headers = ['प्रक्रिया', 'क्र०', 'मतदाता क्र०', 'मकान नं०', 'नाम', 'पिता/पति/माता का नाम', 'लिंग', 'आयु', 'मोबाइल', 'ईमेल'];
    const rows = records.map((r, i) => [
      r.actionType === 'NEW_ADD' ? '1-परिवर्धन' : r.actionType === 'MARRIED_REMOVE' ? '3-अप०' : '2-संशोधन',
      i + 1,
      r.epicNumber || '',
      r.houseNumber || '',
      r.voterName,
      r.relativeName || '',
      r.gender === 'Male' ? 'पु' : r.gender === 'Female' ? 'म' : 'अ',
      r.age,
      r.mobile || '',
      '',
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

  const selectedDistrict = masters.districts.find((d) => d._id === filters.district)?.name || user?.district?.name || records[0]?.district?.name || '-';
  const selectedBlock = masters.blocks.find((b) => b._id === filters.block)?.name || records[0]?.block?.name || '-';
  const selectedTahsil = masters.panchayats.find((p) => p._id === filters.panchayat)?.name || user?.panchayat?.name || records[0]?.panchayat?.name || '-';
  const selectedGramPanchayat = masters.gramPanchayats.find((g) => g._id === filters.gramPanchayat)?.name || records[0]?.gramPanchayat?.name || '-';
  const selectedCenter = masters.pollingCenters.find((c) => c._id === filters.pollingCenter)?.name || records[0]?.pollingCenter?.name || '-';
  const selectedBooth = masters.pollingBooths.find((b) => b._id === filters.pollingBooth)?.name || records[0]?.pollingBooth?.name || '-';
  const selectedWard = masters.wards.find((w) => w._id === filters.ward)?.wardNumber || records[0]?.ward?.wardNumber || '-';
  const selectedVillage = masters.villages.find((v) => v._id === filters.village)?.name || records[0]?.village?.name || '-';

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
              onChange={(e) => setFilters({ ...filters, district: e.target.value, panchayat: '', block: '' })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
            >
              <option value="">जिला चुनें (All Districts)</option>
              {masters.districts.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          )}
          {isAdmin && (
            <select
              value={filters.panchayat}
              onChange={(e) => setFilters({ ...filters, panchayat: e.target.value, block: '' })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
            >
              <option value="">तहसील चुनें (All Tahsils)</option>
              {masters.panchayats
                .filter((p) => !filters.district || p.district?._id === filters.district || p.district === filters.district)
                .map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          )}
          <select
            value={filters.block}
            onChange={(e) => setFilters({ ...filters, block: e.target.value, gramPanchayat: '', village: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">विकास खण्ड चुनें (All Blocks)</option>
            {masters.blocks
              .filter((b) => !filters.panchayat || b.panchayat?._id === filters.panchayat || b.panchayat === filters.panchayat)
              .map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
          <select
            value={filters.gramPanchayat}
            onChange={(e) => setFilters({ ...filters, gramPanchayat: e.target.value, village: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">ग्राम पंचायत चुनें (All Gram Panchayats)</option>
            {masters.gramPanchayats
              .filter((g) => !filters.block || g.block?._id === filters.block || g.block === filters.block)
              .map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
          </select>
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
          <select
            value={filters.actionType}
            onChange={(e) => setFilters({ ...filters, actionType: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
          >
            <option value="">प्रक्रिया चुनें (All Types)</option>
            <option value="NEW_ADD">New Record (1-परिवर्धन)</option>
            <option value="MARRIED_REMOVE">Deletion (3-अप०)</option>
            <option value="DIE_REMOVE">Sanshodhan (2-संशोधन)</option>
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

      {/* Printable Official Format */}
      <div className="bg-white rounded-xl border border-slate-400 shadow-sm overflow-x-auto relative print:border print:border-black print:rounded-none print:shadow-none print:min-h-[96vh] flex flex-col justify-between">
        <div>
        {/* Watermark */}
        <div className="pointer-events-none fixed inset-0 hidden print:flex items-center justify-center z-0">
          <img src="/sec-watermark.png" alt="Watermark" className="w-[460px] h-[460px] object-contain opacity-90" />
        </div>

        {loading ? (
          <Loader text="Loading report..." />
        ) : isAdmin ? (
          <table className="w-full text-xs text-left border-collapse relative z-10">
            <thead className="bg-slate-50 text-slate-900 border-b border-slate-400 print:border-black">
              <tr className="bg-white border-b border-slate-400 print:border-black">
                <th colSpan={12} className="p-3 font-normal text-left">
                  <div className="flex justify-between items-center font-bold text-sm pb-1.5 mb-2">
                    <span className="w-16" />
                    <span className="text-center">पंचायत निर्वाचक नामावली 2027 (प्रथम अनुपूरक)</span>
                    <span className="text-xs font-normal w-16 text-right">Page - 1</span>
                  </div>
                  <div className="grid grid-cols-3 gap-y-1 gap-x-4 text-slate-800">
                    <div><span className="font-semibold">1- जनपद :</span> {selectedDistrict}</div>
                    <div><span className="font-semibold">2- विकास खण्ड :</span> {selectedBlock}</div>
                    <div><span className="font-semibold">3- ग्राम पंचायत :</span> {selectedGramPanchayat}</div>
                    <div className="col-span-2"><span className="font-semibold">4- मतदान केन्द्र :</span> {selectedCenter}</div>
                    <div><span className="font-semibold">5- वार्ड संख्या :</span> {selectedWard}</div>
                    <div className="col-span-3"><span className="font-semibold">6- मतदान स्थल :</span> {selectedBooth}</div>
                    <div className="col-span-3"><span className="font-semibold">7- सम्मिलित राजस्व ग्राम :</span> {selectedVillage}</div>
                  </div>
                </th>
              </tr>
              <tr>
                <th className="px-2 py-1.5">क्र०सं०</th>
                <th className="px-2 py-1.5">मकान नं०</th>
                <th className="px-2 py-1.5">निर्वाचक का नाम</th>
                <th className="px-2 py-1.5">पिता/पति/माता का नाम</th>
                <th className="px-2 py-1.5">लिंग</th>
                <th className="px-2 py-1.5 border-r border-slate-400 print:border-black">आयु</th>
                <th className="px-2 py-1.5">क्र०सं०</th>
                <th className="px-2 py-1.5">मकान नं०</th>
                <th className="px-2 py-1.5">निर्वाचक का नाम</th>
                <th className="px-2 py-1.5">पिता/पति/माता का नाम</th>
                <th className="px-2 py-1.5">लिंग</th>
                <th className="px-2 py-1.5">आयु</th>
              </tr>
            </thead>
            <tbody>
              {[
                { key: 'NEW_ADD', title: 'परिवर्धन' },
                { key: 'DIE_REMOVE', title: 'संशोधन' },
                { key: 'MARRIED_REMOVE', title: 'अपमार्जन' },
              ].map((sec) => {
                const secRecords = records.filter((r) => r.actionType === sec.key);
                const rows = [];
                for (let i = 0; i < secRecords.length; i += 2) {
                  rows.push([secRecords[i], secRecords[i + 1] || null, i]);
                }
                return (
                  <>
                    <tr key={`${sec.key}-hdr`}>
                      <td colSpan={12} className="px-3 py-2 text-center font-bold text-slate-900">
                        {sec.title}
                      </td>
                    </tr>
                    {secRecords.length === 0 ? (
                      <tr key={`${sec.key}-empty`}>
                        <td colSpan={6} className="px-4 py-2 text-right text-slate-600 border-r border-slate-400 print:border-black">
                          कोई डेटा उपलब्ध नहीं है
                        </td>
                        <td colSpan={6} />
                      </tr>
                    ) : (
                      rows.map(([left, right, baseIdx]) => (
                        <tr key={left._id}>
                          <td className="px-2 py-1">{baseIdx + 1}</td>
                          <td className="px-2 py-1">{left.houseNumber || '-'}</td>
                          <td className="px-2 py-1 font-medium text-slate-900">{left.voterName}</td>
                          <td className="px-2 py-1">{left.relativeName || '-'}</td>
                          <td className="px-2 py-1">{left.gender === 'Male' ? 'पु' : left.gender === 'Female' ? 'म' : 'अ'}</td>
                          <td className="px-2 py-1 border-r border-slate-400 print:border-black">{left.age}</td>
                          {right ? (
                            <>
                              <td className="px-2 py-1">{baseIdx + 2}</td>
                              <td className="px-2 py-1">{right.houseNumber || '-'}</td>
                              <td className="px-2 py-1 font-medium text-slate-900">{right.voterName}</td>
                              <td className="px-2 py-1">{right.relativeName || '-'}</td>
                              <td className="px-2 py-1">{right.gender === 'Male' ? 'पु' : right.gender === 'Female' ? 'म' : 'अ'}</td>
                              <td className="px-2 py-1">{right.age}</td>
                            </>
                          ) : (
                            <td colSpan={6} />
                          )}
                        </tr>
                      ))
                    )}
                  </>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-400 print:border-black bg-white">
                <td colSpan={12} className="px-4 py-3">
                  <div className="flex items-end justify-between text-xs">
                    <div className="text-slate-700 font-medium">1 जनवरी को आयु</div>
                    <div className="text-center">
                      {user?.signature && (
                        <img
                          src={user.signature}
                          alt="Officer Signature"
                          className="h-12 mx-auto mb-1 object-contain"
                        />
                      )}
                      <p className="font-semibold text-slate-800">
                        निर्वाचक रजिस्ट्रीकरण अधिकारी / सहायक निर्वाचक रजिस्ट्रीकरण अधिकारी
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        ) : (
          <table className="w-full text-xs text-left border-collapse relative z-10">
            <thead className="bg-slate-100 text-slate-800 border-b border-slate-400 print:border-black">
              <tr className="bg-white border-b border-slate-400 print:border-black">
                <th colSpan={10} className="p-3 font-normal text-left">
                  <div className="flex justify-between items-center font-bold text-sm border-b border-slate-300 pb-1.5 mb-2">
                    <span>पंचायत निर्वाचक नामावली हेतु वृहद पुनरीक्षण दावा आपत्ति में दर्ज परिवर्धन/संशोधन/अपमार्जन का विवरण</span>
                    <span className="text-xs font-normal">Page - 1</span>
                  </div>
                  <p className="text-center font-semibold mb-2">(वेंडर द्वारा प्रविष्ट मिलान हेतु सूची)</p>
                  <div className="grid grid-cols-3 gap-y-1 gap-x-4 text-slate-800">
                    <div><span className="font-semibold">1- जनपद :</span> {selectedDistrict}</div>
                    <div><span className="font-semibold">2- विकास खण्ड :</span> {selectedBlock}</div>
                    <div><span className="font-semibold">3- ग्राम पंचायत :</span> {selectedGramPanchayat}</div>
                    <div className="col-span-2"><span className="font-semibold">4- मतदान केन्द्र :</span> {selectedCenter}</div>
                    <div><span className="font-semibold">5- वार्ड संख्या :</span> {selectedWard}</div>
                    <div className="col-span-3"><span className="font-semibold">6- मतदान स्थल :</span> {selectedBooth}</div>
                    <div className="col-span-3"><span className="font-semibold">7- सम्मिलित राजस्व ग्राम :</span> {selectedVillage}</div>
                  </div>
                </th>
              </tr>
              <tr>
                <th className="px-2 py-2 border-r border-slate-300">प्रक्रिया</th>
                <th className="px-2 py-2 border-r border-slate-300">क्र०</th>
                <th className="px-2 py-2 border-r border-slate-300">मतदाता क्र०</th>
                <th className="px-2 py-2 border-r border-slate-300">मकान नं०</th>
                <th className="px-2 py-2 border-r border-slate-300">नाम</th>
                <th className="px-2 py-2 border-r border-slate-300">पिता/पति/माता का नाम</th>
                <th className="px-2 py-2 border-r border-slate-300">लिंग</th>
                <th className="px-2 py-2 border-r border-slate-300">आयु</th>
                <th className="px-2 py-2 border-r border-slate-300">मोबाइल</th>
                <th className="px-2 py-2">ईमेल</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {(() => {
                let serialCounter = 0;
                return [
                  { key: 'NEW_ADD', title: 'परिवर्धन' },
                  { key: 'DIE_REMOVE', title: 'संशोधन' },
                  { key: 'MARRIED_REMOVE', title: 'अपमार्जन' },
                ].map((sec) => {
                  const secRecords = records.filter((r) => r.actionType === sec.key);
                  return (
                    <>
                      <tr key={`${sec.key}-hdr`} className="bg-slate-50 border-y border-slate-300">
                        <td colSpan={10} className="px-3 py-1.5 text-center font-bold text-slate-900">
                          {sec.title}
                        </td>
                      </tr>
                      {secRecords.length === 0 ? (
                        <tr key={`${sec.key}-empty`}>
                          <td colSpan={10} className="px-4 py-2 text-center text-slate-500">
                            कोई डेटा उपलब्ध नहीं है
                          </td>
                        </tr>
                      ) : (
                        secRecords.map((r) => {
                          serialCounter += 1;
                          return (
                            <tr key={r._id} className="hover:bg-slate-50">
                              <td className="px-2 py-1.5 border-r border-slate-300 font-medium">
                                {r.actionType === 'NEW_ADD' ? '1-परिवर्धन' : r.actionType === 'MARRIED_REMOVE' ? '3-अप०' : '2-संशोधन'}
                              </td>
                              <td className="px-2 py-1.5 border-r border-slate-300">{serialCounter}</td>
                              <td className="px-2 py-1.5 border-r border-slate-300">{r.epicNumber || '-'}</td>
                              <td className="px-2 py-1.5 border-r border-slate-300">{r.houseNumber || '-'}</td>
                              <td className="px-2 py-1.5 border-r border-slate-300 font-medium text-slate-900">{r.voterName}</td>
                              <td className="px-2 py-1.5 border-r border-slate-300">{r.relativeName || '-'}</td>
                              <td className="px-2 py-1.5 border-r border-slate-300">
                                {r.gender === 'Male' ? 'पु' : r.gender === 'Female' ? 'म' : 'अ'}
                              </td>
                              <td className="px-2 py-1.5 border-r border-slate-300">{r.age}</td>
                              <td className="px-2 py-1.5 border-r border-slate-300">{r.mobile || ''}</td>
                              <td className="px-2 py-1.5"></td>
                            </tr>
                          );
                        })
                      )}
                    </>
                  );
                });
              })()}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-400 print:border-black bg-white">
                <td colSpan={10} className="px-4 py-3">
                  <div className="flex items-end justify-between text-xs">
                    <div className="text-slate-700 font-medium">1 जनवरी को आयु</div>
                    <div className="text-center">
                      {user?.signature && (
                        <img
                          src={user.signature}
                          alt="Officer Signature"
                          className="h-12 mx-auto mb-1 object-contain"
                        />
                      )}
                      <p className="font-semibold text-slate-800">
                        निर्वाचक रजिस्ट्रीकरण अधिकारी / सहायक निर्वाचक रजिस्ट्रीकरण अधिकारी
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        )}
        </div>
      </div>
    </div>
  );
}
