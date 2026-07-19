import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const FilterCard = ({ customers, onApply }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [customerId, setCustomerId] = useState('all');

  const handleApply = () => {
    if (!startDate || !endDate) {
      toast.error('Please select both Start Date and End Date to generate the report.');
      return;
    }
    onApply({
      startDate,
      endDate,
      customerId
    });
  };

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setCustomerId('all');
  };



  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 space-y-6"
    >
      <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
          <FiFilter className="mr-2" /> Report Filters
        </h2>
        <div className="space-x-3 text-sm flex items-center">
          <button onClick={resetFilters} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
            Reset Filters
          </button>
          <button 
            onClick={handleApply}
            className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors shadow-sm font-medium"
          >
            Generate Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Report Type */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Report Type</label>
          <select className="w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary">
            <option>Invoice Report</option>
            <option>Customer Report</option>
            <option>Subscription Report</option>
          </select>
        </div>

        {/* Date Range */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Start Date <span className="text-red-500">*</span></label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">End Date <span className="text-red-500">*</span></label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary" required />
          </div>
        </div>


      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        {/* Customer */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Customer</label>
          <select value={customerId} onChange={e => setCustomerId(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="all">All Customers</option>
            {customers && customers.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} {c.company ? `- ${c.company}` : ''}
              </option>
            ))}
          </select>
        </div>

      </div>
      
    </motion.div>
  );
};

export default FilterCard;
