import React, { useContext, useEffect, useState, useRef } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FiArrowLeft, FiPrinter, FiDownload } from 'react-icons/fi';
import html2pdf from 'html2pdf.js';
import { format } from 'date-fns';
import { formatINR } from '../../utils/currencyFormatter';
import { motion } from 'framer-motion';
import InvoiceDocument from '../../components/Invoice/InvoiceDocument';
import toast from 'react-hot-toast';

const InvoicePreview = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const shouldDownload = searchParams.get('download') === 'true';
  const invoiceRef = useRef(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await fetch(`/api/invoices/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success && data.data) {
          setInvoice(data.data);
        } else {
          toast.error(data.message || 'No invoice found.');
        }
      } catch (error) {
        toast.error('Failed to load invoice.');
      } finally {
        setIsLoading(false);
      }
    };
    if (id && token) fetchInvoice();
  }, [id, token]);

  if (isLoading) {
    return (
      <div className="flex justify-center mt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex justify-center mt-20">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center border border-gray-200">
          <p className="text-gray-500 font-medium">No invoice found.</p>
          <Link to="/invoices" className="text-blue-500 hover:underline mt-4 inline-block">Go back to Invoices</Link>
        </div>
      </div>
    );
  }

  // The backend now returns companyDetails and customerDetails along with the invoice payload.
  const previewInvoiceData = invoice.invoiceData || {
    invoiceNumber: invoice.id || invoice.invoiceNumber,
    invoiceDate: invoice.date || invoice.invoiceDate,
    purchaseDate: invoice.purchaseDate || invoice.date,
    dueDate: invoice.dueDate || invoice.date,
    companyName: invoice.companyName || invoice.customerDetails?.companyName || '',
    customerName: invoice.customerName || invoice.customerDetails?.customerName || invoice.customerDetails?.name || '',
    contactPerson: invoice.customerDetails?.contactPerson || invoice.customerDetails?.customerName || invoice.customerDetails?.name || '',
    address: invoice.customerDetails?.address || '',
    phone: invoice.customerDetails?.phone || '',
    email: invoice.customerDetails?.email || '',
    gstNumber: invoice.customerDetails?.gstNumber || '',
    orderMode: invoice.modeOfOrder || invoice.orderMode || 'N/A',
    paymentMode: invoice.modeOfPayment || invoice.paymentMode || 'N/A',
    note: invoice.notes || 'Thank you for your order!'
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const element = invoiceRef.current;
    if (!element) return;
    
    // Temporarily force light mode for PDF generation
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) document.documentElement.classList.remove('dark');

    const opt = {
      margin:       0.5,
      filename:     `Invoice_${invoice.id || invoice.invoiceNumber}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    try {
      html2pdf().set(opt).from(element).save().then(() => {
        if (isDark) document.documentElement.classList.add('dark');
      });
    } catch(err) {
      toast.error('Failed to generate PDF. Please try again.');
      if (isDark) document.documentElement.classList.add('dark');
    }
  };

  useEffect(() => {
    if (invoice && shouldDownload && invoiceRef.current) {
      const timer = setTimeout(() => {
        handleDownloadPDF();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [invoice, shouldDownload]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto space-y-6">
      
      {/* Controls - Hidden when printing */}
      <div className="flex justify-between items-center no-print">
        <Link to="/invoices" className="flex items-center text-gray-500 hover:text-primary transition-colors">
          <FiArrowLeft className="mr-2" /> Back to Invoices
        </Link>
        <div className="flex space-x-4">
          <button onClick={handlePrint} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium flex items-center transition-colors">
            <FiPrinter className="mr-2" /> Print
          </button>
          <button onClick={handleDownloadPDF} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 font-medium flex items-center transition-colors">
            <FiDownload className="mr-2" /> Download PDF
          </button>
        </div>
      </div>

      {/* Invoice Container - This part gets printed/exported */}
      <div className="flex justify-center">
        <div ref={invoiceRef} className="bg-white shadow-md p-10 print:shadow-none print:p-0">
          <InvoiceDocument 
            settings={invoice.companyDetails || { companyName: 'Tech Turf' }}
            invoiceData={previewInvoiceData}
            items={invoice.items || []}
            totals={{ grandTotal: invoice.grandTotal, subtotal: invoice.subtotal, discount: invoice.discount, tax: invoice.tax }}
            isSubscription={invoice.customerDetails?.subscription === 'Yes'}
            isReadOnly={true}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default InvoicePreview;
