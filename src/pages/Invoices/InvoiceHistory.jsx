import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FiSearch, FiEye, FiPrinter, FiDownload, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { formatINR } from '../../utils/currencyFormatter';
import toast from 'react-hot-toast';

const InvoiceHistory = () => {
  const { token } = useContext(AuthContext);
  const [invoices, setInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await fetch('/api/invoices', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success) {
          setInvoices(data.data);
        } else {
          toast.error(data.message || 'Failed to fetch invoices');
        }
      } catch (error) {
        toast.error('Failed to load invoice history.');
      } finally {
        setIsLoading(false);
      }
    };
    if (token) fetchInvoices();
  }, [token]);

  const filteredInvoices = invoices.filter(inv => 
    inv.id.toString().toLowerCase().includes(searchTerm.toLowerCase()) || 
    (inv.customerName && inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        const response = await fetch(`/api/invoices/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success) {
           setInvoices(invoices.filter(i => i.id !== id));
           toast.success('Invoice deleted successfully');
        } else {
           toast.error(data.message || 'Failed to delete invoice');
        }
      } catch (error) {
        toast.error('Failed to delete invoice');
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoice History</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">View and manage all generated invoices.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search invoices..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex space-x-2 w-full sm:w-auto">
            <input type="date" className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 text-sm font-medium focus:outline-none" />
            <button className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium">
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Invoice Number</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Company</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Inv Date</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Due Date</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Payment Mode</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total (₹)</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map(invoice => (
                  <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-900 dark:text-white">{invoice.invoiceNumber || invoice.id}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">{invoice.customerName}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">{invoice.companyName}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      {format(new Date(invoice.date || invoice.invoiceDate || new Date()), 'MMM dd, yyyy')}
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      {invoice.dueDate ? format(new Date(invoice.dueDate), 'MMM dd, yyyy') : '-'}
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">{invoice.paymentMode || 'N/A'}</td>
                    <td className="p-4 text-sm font-medium text-gray-900 dark:text-white">{formatINR(invoice.amount || invoice.grandTotal)}</td>
                    <td className="p-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        ['Paid', 'Completed'].includes(invoice.status) ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 
                        ['Pending', 'Draft'].includes(invoice.status) ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                        'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-right">
                      <div className="flex justify-end space-x-2">
                        <Link to={`/invoices/preview/${invoice.id}`} className="text-gray-400 hover:text-primary transition-colors" title="View"><FiEye /></Link>
                        <Link to={`/invoices/preview/${invoice.id}?download=true`} className="text-gray-400 hover:text-green-500 transition-colors" title="Download"><FiDownload /></Link>
                        <button onClick={() => handleDelete(invoice.id)} className="text-gray-400 hover:text-red-500 transition-colors" title="Delete"><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-gray-500 dark:text-gray-400">
                    No invoices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default InvoiceHistory;
