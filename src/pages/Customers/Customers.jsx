import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FiPlus, FiSearch, FiMoreVertical, FiEdit2, FiTrash2, FiFileText, FiEye, FiX } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Customers = () => {
  const { token } = useContext(AuthContext);
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [previewCustomer, setPreviewCustomer] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/customers', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setCustomers(data.data);
      } else {
        toast.error('Failed to load customers');
      }
    } catch (error) {
      toast.error('Network error. Failed to fetch customers.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    (c.name && c.name.toLowerCase().includes(searchTerm.toLowerCase())) || 
    (c.company && c.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this customer?')) {
      try {
        const response = await fetch(`/api/customers/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          toast.success('Customer deleted successfully');
          setCustomers(customers.filter(c => c.id !== id));
        } else {
          toast.error(data.message || 'Failed to delete customer');
        }
      } catch (error) {
        toast.error('Failed to delete customer.');
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Customers</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your clients and their details.</p>
        </div>
        <Link 
          to="/customers/add"
          className="mt-4 sm:mt-0 flex items-center bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-blue-800 transition-colors"
        >
          <FiPlus className="mr-2" /> Add Customer
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search customers..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex space-x-2 w-full sm:w-auto">
            <button className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium w-full sm:w-auto">
              Filter
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer ID</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Company</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Contact</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sub</th>
                <th className="p-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500 dark:text-gray-400">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      <span className="ml-3">Loading customers...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredCustomers.length > 0 ? (
                filteredCustomers.map(customer => (
                  <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-900 dark:text-white">{customer.customerCode || `CUST-${customer.id}`}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      <div className="font-medium text-gray-900 dark:text-white">{customer.name}</div>
                      <div className="text-xs">{customer.customerType || customer.type}</div>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">{customer.company || '-'}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      <div>{customer.email}</div>
                      <div className="text-xs">{customer.phone}</div>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      {customer.subscription === 'Yes' ? (
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">Yes</span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs font-medium">No</span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-right">
                      <div className="flex justify-end space-x-2">
                        <button onClick={() => setPreviewCustomer(customer)} className="text-gray-400 hover:text-primary transition-colors" title="View"><FiEye /></button>
                        <Link to={`/customers/edit/${customer.id}`} className="text-gray-400 hover:text-blue-500 transition-colors" title="Edit"><FiEdit2 /></Link>
                        <Link to={`/invoices/new?customer=${customer.id}`} className="text-gray-400 hover:text-green-500 transition-colors" title="Generate Invoice"><FiFileText /></Link>
                        <button onClick={() => handleDelete(customer.id)} className="text-gray-400 hover:text-red-500 transition-colors" title="Delete"><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500 dark:text-gray-400">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination placeholder */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400">Showing {filteredCustomers.length} of {customers.length} results</span>
          <div className="flex space-x-1">
            <button className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 bg-primary text-white rounded text-sm font-medium">1</button>
            <button className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {/* Customer Preview Modal */}
      {previewCustomer && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white dark:bg-gray-900 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Customer Details</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{previewCustomer.customerCode || `CUST-${previewCustomer.id}`}</p>
              </div>
              <button onClick={() => setPreviewCustomer(null)} className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FiX size={24} />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="overflow-y-auto p-6 space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4 border-b border-gray-100 dark:border-gray-800 pb-2">Basic Info</h4>
                  <div className="space-y-4">
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Name</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.name}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Company Name</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.company || '-'}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Email</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.email}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Phone</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.phone}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Alternative Phone</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.alternative_phone || previewCustomer.altPhone || '-'}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">GST Number</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.gst_number || previewCustomer.gstNumber || '-'}</span></div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4 border-b border-gray-100 dark:border-gray-800 pb-2">Classification & Address</h4>
                  <div className="space-y-4">
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Customer Type</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.customer_type || previewCustomer.customerType || '-'}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Subscription Status</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.subscription || 'No'}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Address</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.address_line || previewCustomer.address || '-'}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">City</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.city || '-'}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">State</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.state || '-'}</span></div>
                    <div><span className="block text-xs text-gray-500 dark:text-gray-400">Country & Pincode</span><span className="text-sm font-medium text-gray-900 dark:text-white">{previewCustomer.country || '-'} {previewCustomer.pincode ? `(${previewCustomer.pincode})` : ''}</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-end">
              <button onClick={() => setPreviewCustomer(null)} className="px-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 font-medium transition-colors">
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default Customers;
