import React, { useState, useContext, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import { 
  LuSave, LuDownload, LuMail, 
  LuUserPlus, LuSearch, LuPlus, LuTrash2, LuCopy, LuBriefcase, LuUsers
} from 'react-icons/lu';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { formatINR } from '../../utils/currencyFormatter';
import InvoiceDocument from '../../components/Invoice/InvoiceDocument';
import { AuthContext } from '../../context/AuthContext';
import { pdf } from '@react-pdf/renderer';
import InvoicePDF from '../../components/Invoice/InvoicePDF';
import { prepareInvoicePDFPayload } from '../../utils/pdfPayloadHelper';
const InvoiceGenerator = () => {
  const { settings, setSettings } = useContext(AppContext);
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerIdParam = searchParams.get('customer');

  const [companySettings, setCompanySettings] = useState({});
  const [customers, setCustomers] = useState([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(true);

  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const selectedCustomer = useMemo(() => customers.find(c => String(c.id) === String(selectedCustomerId)), [selectedCustomerId, customers]);

  useEffect(() => {
    const fetchCompanySettings = async () => {
      try {
        const response = await fetch('/api/settings', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success && data.data) {
          setCompanySettings(data.data);
          if (setSettings) setSettings(data.data);
        }
      } catch (error) {
        console.error('Failed to load company settings:', error);
      }
    };
    if (token) fetchCompanySettings();
  }, [token, setSettings]);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await fetch('/api/customers', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          setCustomers(data.data);
        }
      } catch (error) {
        toast.error('Failed to load customers');
      } finally {
        setIsLoadingCustomers(false);
      }
    };
    fetchCustomers();
    
    // Fetch next invoice number
    const fetchNextInvoiceNumber = async () => {
      try {
        const response = await fetch('/api/invoices/next-number', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          setInvoiceData(prev => ({ ...prev, invoiceNumber: data.data.invoiceNumber }));
        }
      } catch (error) {
        console.error('Failed to load next invoice number');
      }
    };
    fetchNextInvoiceNumber();
  }, [token]);

  const activeSettings = companySettings.companyName ? companySettings : settings;

  const invoiceRef = useRef(null);

  // Invoice Data State
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: 'Loading...',
    invoiceDate: format(new Date(), 'yyyy-MM-dd'),
    purchaseDate: format(new Date(), 'yyyy-MM-dd'),
    dueDate: format(new Date(new Date().setDate(new Date().getDate() + 7)), 'yyyy-MM-dd'),
    
    // Bill To
    customerName: '',
    companyName: '',
    contactPerson: '',
    address: '',
    phone: '',
    email: '',

    // Order Details
    orderMode: 'Online (Website / App)',
    paymentMode: 'Online (UPI / Card / Net Banking)',

    // Note
    note: 'Thank you for your order!',
  });

  const [items, setItems] = useState([
    { id: Date.now(), description: 'Service or product description', quantity: 1, unitPrice: 10000, discount: 500, taxPercentage: 18 }
  ]);

  // When a customer is selected, pre-fill data
  useEffect(() => {
    if (selectedCustomer) {
      setInvoiceData(prev => ({
        ...prev,
        customerName: selectedCustomer.name || '',
        companyName: selectedCustomer.company || '',
        contactPerson: selectedCustomer.name || '',
        address: selectedCustomer.address || '456 Client Avenue, City, State, PIN Code',
        phone: selectedCustomer.phone || '',
        email: selectedCustomer.email || '',
      }));
    }
  }, [selectedCustomer]);

  useEffect(() => {
    if (customerIdParam) {
      setSelectedCustomerId(customerIdParam);
    }
  }, [customerIdParam]);

  // Data change handlers
  const handleDataChange = (field, value) => {
    setInvoiceData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    if (field === 'description') {
      newItems[index][field] = value;
    } else {
      newItems[index][field] = value === '' ? 0 : Number(value);
    }
    setItems(newItems);
  };

  const addItem = () => setItems([...items, { id: Date.now(), description: '', quantity: 1, unitPrice: 0, discount: 0, taxPercentage: 18 }]);
  
  const duplicateItem = (index) => {
    const item = items[index];
    setItems([...items, { ...item, id: Date.now() }]);
  };

  const removeItem = (index) => {
    if (items.length > 1) {
      const newItems = [...items];
      newItems.splice(index, 1);
      setItems(newItems);
    }
  };

  // Calculations
  const calculatedItems = useMemo(() => {
    return items.map(item => {
      const subtotalBeforeTax = item.quantity * item.unitPrice;
      const afterDiscount = subtotalBeforeTax - item.discount;
      const taxAmt = (afterDiscount * item.taxPercentage) / 100;
      return {
        ...item,
        subtotalBeforeTax,
        discountAmt: item.discount,
        taxAmt,
        rowTotal: afterDiscount + taxAmt
      };
    });
  }, [items]);

  const totals = useMemo(() => {
    return calculatedItems.reduce((acc, item) => {
      acc.subtotal += item.subtotalBeforeTax;
      acc.discount += item.discountAmt;
      acc.tax += item.taxAmt;
      acc.grandTotal += item.rowTotal;
      return acc;
    }, { subtotal: 0, discount: 0, tax: 0, grandTotal: 0 });
  }, [calculatedItems]);

  const [isSaving, setIsSaving] = useState(false);

  const saveInvoice = async (isDraft = false) => {
    if (!selectedCustomer) {
      toast.error('Please select a customer first');
      return;
    }

    if (!items || items.length === 0 || items[0].description === '') {
      toast.error('Please add at least one valid item');
      return;
    }

    const newInvoice = {
      customerId: selectedCustomer.id,
      status: isDraft ? 'Draft' : 'Completed',
      date: invoiceData.invoiceDate,
      items: calculatedItems,
      totals,
      invoiceData
    };

    setIsSaving(true);
    const toastId = toast.loading('Saving invoice...');
    
    try {
      const response = await fetch('/api/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newInvoice)
      });
      const data = await response.json();
      
      if (data.success) {
        window.dispatchEvent(new CustomEvent('invoiceChange'));
        toast.success(`Invoice saved successfully.`, { id: toastId });
        navigate('/invoices'); // Redirect to Invoice History
      } else {
        toast.error(data.message || 'Failed to save invoice.', { id: toastId });
      }
    } catch (error) {
      toast.error('Failed to save invoice.', { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    console.log('[InvoiceGenerator] Step 1: Download PDF button clicked');
    const toastId = toast.loading('Generating PDF...');
    let payload = null;

    try {
      console.log('[InvoiceGenerator] Step 2: Preparing normalized payload...');
      payload = prepareInvoicePDFPayload({
        invoiceData,
        settings: activeSettings,
        customer: selectedCustomer,
        items: calculatedItems,
        totals
      });

      console.log('[InvoiceGenerator] Step 3: Payload prepared:', payload);
      console.log('[InvoiceGenerator] Step 4: Rendering InvoicePDF component...');

      const doc = (
        <InvoicePDF 
          settings={payload.companyDetails}
          invoiceData={payload.invoiceData}
          items={payload.items}
          totals={payload.totals}
          isSubscription={payload.isSubscription}
        />
      );
      
      console.log('[InvoiceGenerator] Step 5: Calling pdf(doc).toBlob()...');
      const blob = await pdf(doc).toBlob();
      console.log('[InvoiceGenerator] Step 6: Blob created successfully:', blob);

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice_${payload.invoiceData.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      
      console.log('[InvoiceGenerator] Step 7: Download started successfully!');
      toast.success('PDF downloaded successfully!', { id: toastId });
    } catch (err) {
      console.error('[InvoiceGenerator] PDF Generation Error:', err);
      console.error('[InvoiceGenerator] Stack:', err.stack);
      if (payload) console.error('[InvoiceGenerator] Payload:', payload);
      toast.error(`Failed to generate PDF: ${err.message || 'Unknown error'}`, { id: toastId });
    } finally {
      toast.dismiss(toastId);
    }
  };

  // STEP 1: CUSTOMER SELECTION
  if (!selectedCustomerId) {
    return (
      <div className="max-w-2xl mx-auto mt-12 sm:mt-24 px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-900 rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100 dark:border-gray-800 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
            <LuSearch size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Create New Invoice</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Select a customer to start generating the invoice document.</p>
          
          <div className="max-w-md mx-auto space-y-4 text-left">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search & Select Customer</label>
              {isLoadingCustomers ? (
                <div className="flex items-center text-sm text-gray-500 py-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                  Loading customers from database...
                </div>
              ) : (
                <select 
                  className="w-full px-4 py-3 rounded-xl border bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                >
                  <option value="">-- Choose a customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} {c.company ? `- ${c.company}` : ''}</option>
                  ))}
                </select>
              )}
            </div>
            
            <div className="flex items-center my-6">
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
              <span className="mx-4 text-xs font-medium text-gray-400 uppercase tracking-widest">Or</span>
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
            </div>

            <Link to="/customers/add" className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium">
              <LuUserPlus className="mr-2" size={18} /> Add New Customer
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24 w-full">
      <div className="flex flex-col items-center">
        <div ref={invoiceRef} className="bg-white print:shadow-none print:p-0">
          <InvoiceDocument 
            settings={activeSettings}
            invoiceData={invoiceData}
            handleDataChange={handleDataChange}
            items={items}
            calculatedItems={calculatedItems}
            handleItemChange={handleItemChange}
            duplicateItem={duplicateItem}
            removeItem={removeItem}
            addItem={addItem}
            totals={totals}
            isSubscription={selectedCustomer?.subscription === 'Yes'}
            isReadOnly={false}
          />
        </div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 md:px-6 md:py-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Change Customer */}
          <div>
            <button 
              type="button"
              onClick={() => setSelectedCustomerId('')} 
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center shadow-sm"
            >
              <LuUsers className="mr-2" size={16} /> Change Customer
            </button>
          </div>

          {/* Right: Actions in exact requested order */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button 
              type="button" 
              onClick={() => saveInvoice(true)} 
              disabled={isSaving} 
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center shadow-sm disabled:opacity-50"
            >
              Save Draft
            </button>

            <button 
              type="button" 
              onClick={() => toast.success('Email dispatch initiated!')} 
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center shadow-sm"
            >
              <LuMail className="mr-2" size={16} /> Email
            </button>

            <button 
              type="button" 
              onClick={handleDownloadPDF} 
              className="px-4 py-2.5 rounded-xl text-sm font-medium bg-gray-800 dark:bg-gray-700 text-white hover:bg-gray-900 dark:hover:bg-gray-600 transition-colors flex items-center shadow-sm"
            >
              <LuDownload className="mr-2" size={16} /> PDF
            </button>

            <button 
              type="button" 
              onClick={() => saveInvoice(false)} 
              disabled={isSaving} 
              className="px-6 py-2.5 rounded-xl text-sm font-medium bg-primary text-white hover:bg-blue-700 transition-colors flex items-center shadow-sm disabled:opacity-50"
            >
              <LuSave className="mr-2" size={16} /> {isSaving ? 'Saving...' : 'Save Invoice'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default InvoiceGenerator;
