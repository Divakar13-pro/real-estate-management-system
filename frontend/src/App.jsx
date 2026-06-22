import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute, RoleRoute } from './routes/PrivateRoute';
import './styles/global.css';

// Pages
import Login       from './pages/Login';
import Register    from './pages/Register';
import Unauthorized from './pages/Unauthorized';

// Admin
import AdminDashboard  from './pages/admin/AdminDashboard';
import AdminUsers      from './pages/admin/AdminUsers';
import AdminProperties from './pages/admin/AdminProperties';

// Owner
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerProperties from './pages/owner/OwnerProperties';
import AddProperty    from './pages/owner/AddProperty';
import EditProperty   from './pages/owner/EditProperty';

// User
import UserHome       from './pages/user/UserHome';
import PropertyDetail from './pages/user/PropertyDetail';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"        element={<Navigate to="/login" replace />} />
          <Route path="/login"   element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* User routes */}
          <Route path="/browse" element={
            <PrivateRoute><UserHome /></PrivateRoute>
          }/>
          <Route path="/properties/:id" element={
            <PrivateRoute><PropertyDetail /></PrivateRoute>
          }/>

          {/* Owner routes */}
          <Route path="/owner" element={
            <RoleRoute roles={['OWNER','ADMIN']}><OwnerDashboard /></RoleRoute>
          }/>
          <Route path="/owner/properties" element={
            <RoleRoute roles={['OWNER','ADMIN']}><OwnerProperties /></RoleRoute>
          }/>
          <Route path="/owner/properties/add" element={
            <RoleRoute roles={['OWNER','ADMIN']}><AddProperty /></RoleRoute>
          }/>
          <Route path="/owner/properties/edit/:id" element={
            <RoleRoute roles={['OWNER','ADMIN']}><EditProperty /></RoleRoute>
          }/>

          {/* Admin routes */}
          <Route path="/admin" element={
            <RoleRoute roles={['ADMIN']}><AdminDashboard /></RoleRoute>
          }/>
          <Route path="/admin/users" element={
            <RoleRoute roles={['ADMIN']}><AdminUsers /></RoleRoute>
          }/>
          <Route path="/admin/properties" element={
            <RoleRoute roles={['ADMIN']}><AdminProperties /></RoleRoute>
          }/>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
