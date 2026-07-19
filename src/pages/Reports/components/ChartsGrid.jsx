import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { formatINR } from '../../../utils/currencyFormatter';
import { LuUsers, LuUserCheck, LuUserX } from 'react-icons/lu';

const ChartsGrid = ({ summaryData }) => {
  if (!summaryData) return null;

  const invoiceStatsData = [
    { name: 'Paid', count: summaryData.paidInvoices || 0 },
    { name: 'Pending', count: summaryData.pendingInvoices || 0 },
    { name: 'Cancelled', count: summaryData.cancelledInvoices || 0 }
  ];

  const CustomTooltip = ({ active, payload, label, formatter }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 text-white p-3 rounded-lg shadow-xl text-sm border border-gray-700">
          <p className="font-semibold mb-1">{label}</p>
          <p className="text-gray-300">
            {payload[0].name || payload[0].dataKey}: <span className="font-bold text-white">
              {formatter ? formatter(payload[0].value) : payload[0].value}
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* 1. Revenue Graph - Spans full width (3 columns) */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 lg:col-span-3">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Revenue Graph</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={summaryData.revenueGraphData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} tickFormatter={(value) => formatINR(value)} />
              <RechartsTooltip content={<CustomTooltip formatter={(val) => formatINR(val)} />} />
              <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" animationDuration={1000} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Subscription Members - Spans full width (3 columns) */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 lg:col-span-3">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Subscription Members</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl flex items-center border border-blue-100 dark:border-blue-800/30">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-800/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mr-4">
              <LuUsers size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Members</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{summaryData.subscriptionMembers?.total || 0}</h3>
            </div>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl flex items-center border border-green-100 dark:border-green-800/30">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-800/50 flex items-center justify-center text-green-600 dark:text-green-400 mr-4">
              <LuUserCheck size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Members</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{summaryData.subscriptionMembers?.active || 0}</h3>
            </div>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-xl flex items-center border border-red-100 dark:border-red-800/30">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-800/50 flex items-center justify-center text-red-600 dark:text-red-400 mr-4">
              <LuUserX size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Expired Members</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{summaryData.subscriptionMembers?.expired || 0}</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartsGrid;
