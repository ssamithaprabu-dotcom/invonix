import React, { useContext, useEffect, useState, useRef } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FiArrowLeft, FiPrinter, FiDownload } from 'react-icons/fi';
import { pdf } from '@react-pdf/renderer';
import InvoicePDF from '../../components/Invoice/InvoicePDF';
import { prepareInvoicePDFPayload } from '../../utils/pdfPayloadHelper';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import InvoiceDocument from '../../components/Invoice/InvoiceDocument';

const InvoicePreview = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const shouldDownload = searchParams.get('download') === 'true';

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

  useEffect(() => {
    if (invoice && shouldDownload) {
      const timer = setTimeout(() => {
        handleDownloadPDF();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [invoice, shouldDownload]);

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

  // The backend returns companyDetails and customerDetails along with the invoice payload.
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

  const calculatedItems = (invoice?.items || []).map(item => {
    const qty = item.quantity || 0;
    const price = item.unitPrice || 0;
    const subtotalBeforeTax = qty * price;
    const discountAmt = item.discount || item.discountAmt || 0;
    const afterDiscount = subtotalBeforeTax - discountAmt;
    const taxPct = item.taxPercentage || item.tax || 0;
    const taxAmt = item.taxAmount || (afterDiscount * taxPct) / 100;
    const rowTotal = item.rowTotal || item.lineTotal || (afterDiscount + taxAmt);
    return {
      ...item,
      subtotalBeforeTax,
      discountAmt,
      taxAmt,
      rowTotal
    };
  });

  const totals = {
    subtotal: Number(invoice?.subtotal ?? 0),
    discount: Number(invoice?.discount ?? invoice?.totalDiscount ?? 0),
    tax: Number(invoice?.tax ?? invoice?.totalTax ?? 0),
    grandTotal: Number(invoice?.grandTotal ?? invoice?.amount ?? 0)
  };

  const isSubscription = invoice?.subscriptionStatus === 'Yes' || invoice?.customerDetails?.subscription === 'Yes';

  const companyDetails = invoice?.companyDetails || {
    companyName: 'Tech Turf',
    logo: '',
    address: '',
    phone: '',
    email: '',
    gstNumber: ''
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    console.log('[InvoicePreview] Step 1: Download PDF button clicked');
    const toastId = toast.loading('Generating PDF...');
    let payload = null;

    try {
      console.log('[InvoicePreview] Step 2: Preparing normalized payload...');
      payload = prepareInvoicePDFPayload({
        invoiceData: previewInvoiceData,
        settings: companyDetails,
        customer: invoice?.customerDetails || {},
        items: calculatedItems,
        totals
      });

      console.log('[InvoicePreview] Step 3: Payload prepared:', payload);
      console.log('[InvoicePreview] Step 4: Rendering InvoicePDF component...');

      const doc = (
        <InvoicePDF 
          settings={payload.companyDetails}
          invoiceData={payload.invoiceData}
          items={payload.items}
          totals={payload.totals}
          isSubscription={payload.isSubscription}
        />
      );
      
      console.log('[InvoicePreview] Step 5: Calling pdf(doc).toBlob()...');
      const blob = await pdf(doc).toBlob();
      console.log('[InvoicePreview] Step 6: Blob created successfully:', blob);

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice_${payload.invoiceData.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      
      console.log('[InvoicePreview] Step 7: Download started successfully!');
      toast.success('PDF generated successfully!', { id: toastId });
      
      if (shouldDownload) {
        setTimeout(() => {
          window.history.back();
        }, 1500);
      }
    } catch (err) {
      console.error('[InvoicePreview] PDF Generation Error:', err);
      console.error('[InvoicePreview] Stack:', err?.stack);
      if (payload) console.error('[InvoicePreview] Payload:', payload);
      toast.error(`Failed to generate PDF: ${err.message || 'Unknown error'}`, { id: toastId });
    } finally {
      toast.dismiss(toastId);
    }
  };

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

      {/* Invoice Container - Matched to InvoiceGenerator layout */}
      <div className="flex flex-col items-center">
        <div className="bg-white print:shadow-none print:p-0">
          <InvoiceDocument 
            settings={companyDetails}
            invoiceData={previewInvoiceData}
            items={invoice.items || []}
            calculatedItems={calculatedItems}
            totals={totals}
            isSubscription={isSubscription}
            isReadOnly={true}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default InvoicePreview;
