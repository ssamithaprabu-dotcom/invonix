import React, { createContext, useState } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Mock Data State
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [reports, setReports] = useState([]);
  const [settings, setSettings] = useState({});
  const [user, setUser] = useState({});

  return (
    <AppContext.Provider value={{
      customers, setCustomers,
      invoices, setInvoices,
      subscriptions, setSubscriptions,
      reports, setReports,
      settings, setSettings,
      user, setUser
    }}>
      {children}
    </AppContext.Provider>
  );
};
