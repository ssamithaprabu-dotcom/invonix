import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSave, FiX } from 'react-icons/fi';
import { motion } from 'framer-motion';

const AddCustomer = () => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [nextCode, setNextCode] = useState('Loading...');

  React.useEffect(() => {
    const fetchNextCode = async () => {
      try {
        const res = await fetch('/api/customers/next-code', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setNextCode(data.data.code);
        }
      } catch (err) {
        setNextCode('CUST-XXX');
      }
    };
    fetchNextCode();
  }, [token]);

  const onSubmit = async (data) => {
    try {
      setIsSaving(true);
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (result.success) {
        toast.success('Customer added successfully!');
        navigate('/customers');
      } else {
        toast.error(result.message || 'Failed to add customer');
      }
    } catch (error) {
      toast.error('Network error. Failed to save customer.');
    } finally {
      setIsSaving(false);
    }
  };

  const InputField = ({ label, name, type = 'text', required, colSpan = 1 }) => (
    <div className={`col-span-1 md:col-span-${colSpan}`}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        {...register(name, { required: required ? `${label} is required` : false })}
        className={`w-full px-4 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary ${errors[name] ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'}`}
      />
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>}
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center space-x-4">
        <Link to="/customers" className="p-2 bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800 text-gray-500 hover:text-primary transition-colors">
          <FiArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Customer</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Enter the details of your new client.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2 mb-4">Basic Information</h3>
            <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Customer ID</p>
                <p className="text-xs text-blue-500/80 dark:text-blue-400/80">Auto-generated on save</p>
              </div>
              <div className="font-mono text-lg font-bold text-blue-700 dark:text-blue-300">
                {nextCode}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Customer Name" name="name" required />
              <InputField label="Company Name" name="company" />
              <InputField label="Email Address" name="email" type="email" required />
              <InputField label="Phone Number" name="phone" required />
              <InputField label="Alternative Phone" name="altPhone" />
              <InputField label="GST Number" name="gstNumber" />
            </div>
          </div>

          {/* Classification */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2 mb-4">Classification</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Customer Type <span className="text-red-500">*</span></label>
                <select 
                  {...register('customerType', { required: 'Type is required' })}
                  className="w-full px-4 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Type</option>
                  <option value="Individual">Individual</option>
                  <option value="Company">Company</option>
                </select>
                {errors.customerType && <p className="text-red-500 text-xs mt-1">{errors.customerType.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subscription</label>
                <select 
                  {...register('subscription')}
                  className="w-full px-4 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2 mb-4">Address Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address Line</label>
                <input
                  {...register('address')}
                  className="w-full px-4 py-2 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <InputField label="City" name="city" />
              <InputField label="State" name="state" />
              <InputField label="Country" name="country" />
              <InputField label="Pincode" name="pincode" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={() => reset()}
              className="px-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium flex items-center transition-colors"
            >
              <FiX className="mr-2" /> Reset
            </button>
            <Link 
              to="/customers"
              className="px-6 py-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 font-medium transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 font-medium flex items-center transition-colors disabled:opacity-50"
            >
              <FiSave className="mr-2" /> {isSaving ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default AddCustomer;
