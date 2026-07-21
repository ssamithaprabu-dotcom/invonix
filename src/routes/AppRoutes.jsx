import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from '../components/ProtectedRoute';

import Login from '../pages/Auth/Login';
import ForgotPassword from '../pages/Auth/ForgotPassword';

import Dashboard from '../pages/Dashboard/Dashboard';
import Customers from '../pages/Customers/Customers';
import AddCustomer from '../pages/Customers/AddCustomer';

import InvoiceGenerator from '../pages/Invoices/InvoiceGenerator';
import InvoicePreview from '../pages/Invoices/InvoicePreview';

import InvoiceHistory from '../pages/Invoices/InvoiceHistory';
import Reports from '../pages/Reports/Reports';
import Profile from '../pages/Profile/Profile';

const NotFound = () => <div className="p-4 text-center">404 Not Found</div>;

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/add" element={<AddCustomer />} />
        <Route path="/customers/edit/:id" element={<AddCustomer />} />
        <Route path="/invoices/new" element={<InvoiceGenerator />} />
        <Route path="/invoices/preview/:id" element={<InvoicePreview />} />
        <Route path="/invoices" element={<InvoiceHistory />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
