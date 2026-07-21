import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiFilter, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';

const FilterCard = ({ customers, onApply }) => {
  const [reportType, setReportType] = useState('Revenue Report');
  const [customerId, setCustomerId] = useState('all');
  const [dateFilterPreset, setDateFilterPreset] = useState('This Month');
  
  // Set default initial date range to 'This Month'
  const initialRange = (() => {
    const now = new Date();
    return {
      startDate: format(startOfMonth(now), 'yyyy-MM-dd'),
      endDate: format(endOfMonth(now), 'yyyy-MM-dd')
    };
  })();

  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);

  const handlePresetChange = (preset) => {
    setDateFilterPreset(preset);
    if (preset === 'Custom Date Range') {
      return;
    }
    const now = new Date();
    if (preset === 'Today') {
      const todayStr = format(now, 'yyyy-MM-dd');
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === 'This Week') {
      const start = startOfWeek(now, { weekStartsOn: 1 });
      const end = endOfWeek(now, { weekStartsOn: 1 });
      setStartDate(format(start, 'yyyy-MM-dd'));
      setEndDate(format(end, 'yyyy-MM-dd'));
    } else if (preset === 'This Month') {
      const start = startOfMonth(now);
      const end = endOfMonth(now);
      setStartDate(format(start, 'yyyy-MM-dd'));
      setEndDate(format(end, 'yyyy-MM-dd'));
    } else if (preset === 'This Year') {
      const start = startOfYear(now);
      const end = endOfYear(now);
      setStartDate(format(start, 'yyyy-MM-dd'));
      setEndDate(format(end, 'yyyy-MM-dd'));
    }
  };

  const handleApply = () => {
    onApply({
      reportType,
      dateFilterPreset,
      startDate,
      endDate,
      customerId
    });
  };

  const resetFilters = () => {
    const now = new Date();
    const defaultStart = format(startOfMonth(now), 'yyyy-MM-dd');
    const defaultEnd = format(endOfMonth(now), 'yyyy-MM-dd');
    setReportType('Revenue Report');
    setCustomerId('all');
    setDateFilterPreset('This Month');
    setStartDate(defaultStart);
    setEndDate(defaultEnd);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 space-y-6"
    >
      <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
          <FiFilter className="mr-2 text-primary" /> Report Filters
        </h2>
        <div className="space-x-3 text-sm flex items-center">
          <button onClick={resetFilters} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors flex items-center">
            <FiRefreshCw className="mr-1" /> Reset Filters
          </button>
          <button 
            onClick={handleApply}
            className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-blue-800 transition-colors shadow-sm font-medium"
          >
            Generate Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Report Type */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Report Type</label>
          <select 
            value={reportType} 
            onChange={e => setReportType(e.target.value)} 
            className="w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary font-medium"
          >
            <option value="Revenue Report">Revenue Report</option>
            <option value="Invoice Report">Invoice Report</option>
          </select>
        </div>

        {/* 2. Customer Filter */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Customer</label>
          <select 
            value={customerId} 
            onChange={e => setCustomerId(e.target.value)} 
            className="w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary font-medium"
          >
            <option value="all">All Customers</option>
            {customers && customers.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} {c.company ? `- ${c.company}` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Date Filter Preset */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Date Filter</label>
          <select 
            value={dateFilterPreset} 
            onChange={e => handlePresetChange(e.target.value)} 
            className="w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary font-medium"
          >
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
            <option value="This Year">This Year</option>
            <option value="Custom Date Range">Custom Date Range</option>
          </select>
        </div>

        {/* 4. Date Range Inputs */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
            <input 
              type="date" 
              value={startDate} 
              onChange={e => {
                setStartDate(e.target.value);
                setDateFilterPreset('Custom Date Range');
              }} 
              className="w-full px-2 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary text-xs font-medium" 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">End Date</label>
            <input 
              type="date" 
              value={endDate} 
              onChange={e => {
                setEndDate(e.target.value);
                setDateFilterPreset('Custom Date Range');
              }} 
              className="w-full px-2 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary text-xs font-medium" 
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FilterCard;
