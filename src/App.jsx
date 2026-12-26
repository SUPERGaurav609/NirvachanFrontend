import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Profile from './pages/Profile';
import ChangePassword from './pages/ChangePassword';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDistricts from './pages/admin/ManageDistricts';
import ManageBlocks from './pages/admin/ManageBlocks';
import ManageGramPanchayats from './pages/admin/ManageGramPanchayats';
import ManagePanchayats from './pages/admin/ManagePanchayats';
import ManagePollingCenters from './pages/admin/ManagePollingCenters';
import ManagePollingBooths from './pages/admin/ManagePollingBooths';
import ManageWards from './pages/admin/ManageWards';
import ManageVillages from './pages/admin/ManageVillages';
import ManageEmployees from './pages/admin/ManageEmployees';
import BulkUpload from './pages/admin/BulkUpload';
import ManagePanchayatData from './pages/admin/ManagePanchayatData';
import PrintReport from './pages/PrintReport';

import PanchayatDashboard from './pages/panchayat/PanchayatDashboard';
import ManageNirvachanData from './pages/panchayat/ManageNirvachanData';
import AllData from './pages/panchayat/AllData';

function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/panchayat'} replace />;
  }
  return <Layout>{children}</Layout>;
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/panchayat'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RootRedirect />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/districts" element={<ProtectedRoute role="admin"><ManageDistricts /></ProtectedRoute>} />
          <Route path="/admin/blocks" element={<ProtectedRoute role="admin"><ManageBlocks /></ProtectedRoute>} />
          <Route path="/admin/gram-panchayats" element={<ProtectedRoute role="admin"><ManageGramPanchayats /></ProtectedRoute>} />
          <Route path="/admin/panchayats" element={<ProtectedRoute role="admin"><ManagePanchayats /></ProtectedRoute>} />
          <Route path="/admin/polling-centers" element={<ProtectedRoute role="admin"><ManagePollingCenters /></ProtectedRoute>} />
          <Route path="/admin/polling-booths" element={<ProtectedRoute role="admin"><ManagePollingBooths /></ProtectedRoute>} />
          <Route path="/admin/wards" element={<ProtectedRoute role="admin"><ManageWards /></ProtectedRoute>} />
          <Route path="/admin/villages" element={<ProtectedRoute role="admin"><ManageVillages /></ProtectedRoute>} />
          <Route path="/admin/print-report" element={<ProtectedRoute role="admin"><PrintReport /></ProtectedRoute>} />
          <Route path="/admin/employees" element={<ProtectedRoute role="admin"><ManageEmployees /></ProtectedRoute>} />
          <Route path="/admin/bulk-upload" element={<ProtectedRoute role="admin"><BulkUpload /></ProtectedRoute>} />
          <Route path="/admin/panchayat-data" element={<ProtectedRoute role="admin"><ManagePanchayatData /></ProtectedRoute>} />
          <Route path="/admin/profile" element={<ProtectedRoute role="admin"><Profile /></ProtectedRoute>} />
          <Route path="/admin/change-password" element={<ProtectedRoute role="admin"><ChangePassword /></ProtectedRoute>} />

          {/* Panchayat Employee Routes */}
          <Route path="/panchayat" element={<ProtectedRoute role="panchayat"><PanchayatDashboard /></ProtectedRoute>} />
          <Route path="/panchayat/manage-data" element={<ProtectedRoute role="panchayat"><ManageNirvachanData /></ProtectedRoute>} />
          <Route path="/panchayat/all-data" element={<ProtectedRoute role="panchayat"><AllData /></ProtectedRoute>} />
          <Route path="/panchayat/print-report" element={<ProtectedRoute role="panchayat"><PrintReport /></ProtectedRoute>} />
          <Route path="/panchayat/profile" element={<ProtectedRoute role="panchayat"><Profile /></ProtectedRoute>} />
          <Route path="/panchayat/change-password" element={<ProtectedRoute role="panchayat"><ChangePassword /></ProtectedRoute>} />

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
