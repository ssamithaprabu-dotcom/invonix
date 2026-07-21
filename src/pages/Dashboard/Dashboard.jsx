import React, { useContext, useState, useEffect, useCallback } from 'react';
import { AppContext } from '../../context/AppContext';
import { AuthContext } from '../../context/AuthContext';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import { 
  LuFileText, LuUserPlus, LuCreditCard, LuChartPie, 
  LuSettings, LuCircleAlert 
} from 'react-icons/lu';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/currencyFormatter';

const Dashboard = () => {
  const { user } = useContext(AppContext);
  const { token } = useContext(AuthContext);
  const [revenueFilter, setRevenueFilter] = useState('Weekly Revenue');
  const [revenueData, setRevenueData] = useState([]);
  const [isLoadingGraph, setIsLoadingGraph] = useState(false);

  const fetchRevenueData = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoadingGraph(true);
      const res = await fetch(`/api/dashboard/revenue?period=${encodeURIComponent(revenueFilter)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await res.json();
      if (result.success && Array.isArray(result.data)) {
        setRevenueData(result.data);
      }
    } catch (err) {
      console.error('Failed to fetch revenue analytics:', err);
    } finally {
      setIsLoadingGraph(false);
    }
  }, [revenueFilter, token]);

  useEffect(() => {
    fetchRevenueData();

    const handleInvoiceChange = () => {
      fetchRevenueData();
    };

    window.addEventListener('invoiceChange', handleInvoiceChange);
    window.addEventListener('focus', handleInvoiceChange);

    return () => {
      window.removeEventListener('invoiceChange', handleInvoiceChange);
      window.removeEventListener('focus', handleInvoiceChange);
    };
  }, [fetchRevenueData]);

  const quickActions = [
    { title: 'Create Invoice', desc: 'New billing', icon: LuFileText, link: '/invoices/new', color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Add Customer', desc: 'New client', icon: LuUserPlus, link: '/customers/add', color: 'text-green-500', bg: 'bg-green-500/10' },
    { title: 'Record Payment', desc: 'Log receipt', icon: LuCreditCard, link: '/invoices', color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'Generate Report', desc: 'Analytics', icon: LuChartPie, link: '/reports', color: 'text-pink-500', bg: 'bg-pink-500/10' },
  ];

  const activities = [
    { id: 1, user: 'John Doe', action: 'Created Invoice #INV-2026-0005', time: '10 mins ago', status: 'Success', icon: LuFileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { id: 2, user: 'Jane Smith', action: 'Added new customer Acme Corp', time: '1 hour ago', status: 'Success', icon: LuUserPlus, color: 'text-green-500', bg: 'bg-green-500/10' },
    { id: 4, user: 'Admin', action: 'Updated Company Settings', time: 'Yesterday', status: 'Info', icon: LuSettings, color: 'text-gray-500', bg: 'bg-gray-500/10' },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Welcome Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name}! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Here is what's happening with your business today.</p>
        </div>
        <div className="mt-4 sm:mt-0 text-right">
          <p className="text-lg font-medium text-gray-900 dark:text-white">{format(new Date(), 'EEEE, MMMM dd, yyyy')}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{format(new Date(), 'hh:mm a')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 2. Monthly Revenue Graph */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Revenue Overview</h2>
              <div className="flex flex-wrap bg-gray-50 dark:bg-gray-800 rounded-lg p-1 text-xs">
                {['Weekly Revenue', 'Monthly Revenue', 'Yearly Revenue'].map(f => (
                  <button 
                    key={f} 
                    onClick={() => setRevenueFilter(f)}
                    className={`px-3 py-1.5 rounded-md transition-colors ${revenueFilter === f ? 'bg-white dark:bg-gray-700 shadow-sm font-medium text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0A3D91" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#0A3D91" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} tickFormatter={(value) => formatINR(value)} />
                  <RechartsTooltip formatter={(value) => [formatINR(value), 'Revenue']} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                  <Area type="monotone" dataKey="revenue" stroke="#0A3D91" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" animationDuration={1000} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Recent Activities */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Activities</h2>
            </div>
            <div className="space-y-4">
              {activities.map(act => (
                <div key={act.id} className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors border border-transparent hover:border-gray-100 dark:hover:border-gray-700">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 shrink-0 ${act.bg} ${act.color}`}>
                    <act.icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{act.action}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">By {act.user} • {act.time}</p>
                  </div>
                  <div className="shrink-0 ml-2">
                    <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${act.status === 'Success' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : act.status === 'Failed' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'}`}>
                      {act.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>



        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* 7. Quick Actions */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, idx) => (
                <Link to={action.link} key={idx}>
                  <motion.div 
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="flex flex-col items-start p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all h-full"
                  >
                    <div className={`p-2 rounded-lg mb-3 ${action.bg} ${action.color}`}>
                      <action.icon size={20} />
                    </div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">{action.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{action.desc}</p>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>



        </div>
      </div>
    </div>
  );
};

export default Dashboard;
