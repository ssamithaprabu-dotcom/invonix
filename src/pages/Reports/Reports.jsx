import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { FiDownload, FiFileText, FiUsers, FiFile, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { formatINR } from '../../utils/currencyFormatter';
import { LuIndianRupee, LuBriefcase } from 'react-icons/lu';
import { pdf } from '@react-pdf/renderer';
import ReportPDF from '../../components/Report/ReportPDF';
import { prepareReportPDFPayload } from '../../utils/pdfPayloadHelper';
import { format } from 'date-fns';

import FilterCard from './components/FilterCard';
import SummaryCard from './components/SummaryCard';
import ChartsGrid from './components/ChartsGrid';
import ReportTable from './components/ReportTable';
import ReportDrawer from './components/ReportDrawer';

const Reports = () => {
  const { customers, settings } = useContext(AppContext);
  const { token, user } = useContext(AuthContext);
  const [reports, setReports] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  
  const [currentFilters, setCurrentFilters] = useState({});
  const [summaryData, setSummaryData] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [customersList, setCustomersList] = useState([]);

  const reportRef = useRef(null);

  const fetchReportsHistory = async () => {
    try {
      const response = await fetch('/api/reports/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setReports(data.data);
      }
    } catch (error) {
      console.error('Failed to load reports history', error);
    }
  };

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await fetch('/api/customers', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          setCustomersList(data.data);
        }
      } catch (error) {
        toast.error('Failed to load customers');
      }
    };
    if (token) {
      fetchCustomers();
      fetchReportsHistory();
    }
  }, [token]);

  const fetchSummary = async (filters = {}) => {
    setIsFetching(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.quickFilter) queryParams.append('quickFilter', filters.quickFilter);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);
      if (filters.customerId && filters.customerId !== 'all') queryParams.append('customerId', filters.customerId);

      const response = await fetch(`/api/reports/summary?${queryParams.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setSummaryData(data.data);
        
        // Save to database
        const reportPayload = {
          id: `REP-${Date.now()}`,
          report_number: `REP-${Date.now()}`,
          report_type: 'Invoice Report',
          customer_id: filters.customerId !== 'all' ? filters.customerId : null,
          customer_name: filters.customerId && filters.customerId !== 'all' 
            ? customersList.find(c => String(c.id) === String(filters.customerId))?.name || 'Selected Customer' 
            : 'All Customers',
          start_date: filters.startDate || null,
          end_date: filters.endDate || null,
          generated_by: user?.name || 'Administrator',
          total_records: data.data.totalInvoices || 0,
          total_amount: data.data.totalRevenue || 0
        };

        try {
          const saveResponse = await fetch('/api/reports/history', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(reportPayload)
          });
          const saveData = await saveResponse.json();
          if (saveData.success) {
            fetchReportsHistory(); // Refresh table
            toast.success('Report generated successfully!');
          }
        } catch (saveError) {
          console.error('Failed to save report to history', saveError);
          toast.error('Report generated but failed to save to history.');
        }

      } else {
        toast.error(data.message || 'Failed to generate report.');
      }
    } catch (error) {
      toast.error('Failed to generate report.');
    } finally {
      setIsFetching(false);
    }
  };

  // useEffect removed to prevent automatic report generation on mount

  const handleGenerate = () => {
    // Toast is now handled inside fetchSummary or FilterCard
    fetchSummary(currentFilters);
  };

  const handleView = (report) => {
    setSelectedReport(report);
    setIsDrawerOpen(true);
  };

  const handleDelete = async (id) => {
    if(window.confirm('Delete this report?')) {
      try {
        const response = await fetch(`/api/reports/history/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          setReports(reports.filter(r => r.id !== id));
          toast.success('Report deleted successfully');
        } else {
          toast.error(data.message || 'Failed to delete report');
        }
      } catch (error) {
        toast.error('Failed to delete report');
      }
    }
  };

  const handleApplyFilters = (filters) => {
    setCurrentFilters(filters);
    fetchSummary(filters);
  };

  const handleDownloadPDF = async () => {
    if (!summaryData) {
      toast.error('No data available to export.');
      return;
    }

    console.log('[Reports] Step 1: Download PDF button clicked');
    setIsExporting(true);
    const toastId = toast.loading('Generating PDF...');
    let payload = null;
    
    try {
      console.log('[Reports] Step 2: Preparing normalized report payload...');
      const selectedCustName = currentFilters.customerId && currentFilters.customerId !== 'all' 
        ? customersList.find(c => String(c.id) === String(currentFilters.customerId))?.name || 'Selected Customer' 
        : 'All Customers';

      payload = prepareReportPDFPayload({
        summaryData,
        settings,
        filters: {
          ...currentFilters,
          customerName: selectedCustName
        }
      });

      console.log('[Reports] Step 3: Payload prepared:', payload);
      console.log('[Reports] Step 4: Rendering ReportPDF component...');

      const doc = (
        <ReportPDF 
          settings={payload.companyDetails}
          currentFilters={currentFilters}
          summaryData={payload.summaryData}
          customerName={payload.customerName}
        />
      );
      
      console.log('[Reports] Step 5: Calling pdf(doc).toBlob()...');
      const blob = await pdf(doc).toBlob();
      console.log('[Reports] Step 6: Blob created successfully:', blob);

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(currentFilters.reportType || 'Report').replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      
      console.log('[Reports] Step 7: Download started successfully!');
      toast.success('PDF generated successfully!', { id: toastId });
    } catch (error) {
      console.error('[Reports] PDF Generation Error:', error);
      console.error('[Reports] Stack:', error?.stack);
      if (payload) console.error('[Reports] Payload:', payload);
      toast.error(`Failed to download PDF: ${error.message || 'Unknown error'}`, { id: toastId });
    } finally {
      setIsExporting(false);
      toast.dismiss(toastId);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Generate, analyze and export business revenue and invoice reports.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setIsPreviewModalOpen(true)} disabled={isExporting || isFetching || !summaryData || summaryData.totalInvoices === 0} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium flex items-center transition-colors disabled:opacity-50">
            <FiEye className="mr-2" /> Preview Report
          </button>
          <button onClick={handleDownloadPDF} disabled={isExporting || isFetching || !summaryData || summaryData.totalInvoices === 0} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 font-medium flex items-center transition-colors shadow-sm disabled:opacity-50">
            <FiDownload className="mr-2" /> {isExporting ? 'Exporting...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <FilterCard customers={customersList} onApply={handleApplyFilters} />

      {/* Hidden Printable Area Wrapper - Or inside Modal */}
      {isFetching ? (
        <div className="flex justify-center p-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : summaryData && summaryData.totalInvoices === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-20 text-center">
          <p className="text-gray-500 dark:text-gray-400 font-medium">No records found for the selected filters.</p>
        </div>
      ) : summaryData ? (
        <>
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-12 text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 dark:text-green-400">
              <FiFileText size={32} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Report Ready</h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium mb-6">Your report has been generated successfully.</p>
            <div className="flex justify-center space-x-4">
              <button onClick={() => setIsPreviewModalOpen(true)} className="px-6 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 font-medium transition-colors flex items-center">
                <FiEye className="mr-2" /> Preview Report
              </button>
              <button onClick={handleDownloadPDF} className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 font-medium transition-colors flex items-center">
                <FiDownload className="mr-2" /> Download PDF
              </button>
            </div>
          </div>

          {/* Modal Preview */}
          {isPreviewModalOpen && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 print:p-0 print:bg-transparent">
              <div className="relative bg-gray-100 dark:bg-gray-900 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:bg-white print:rounded-none">
                
                {/* Modal Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 print:hidden">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Report Preview</h3>
                  <div className="flex items-center space-x-3">
                    <button onClick={handleDownloadPDF} className="px-3 py-1.5 bg-primary text-white rounded-lg hover:bg-blue-800 transition-colors flex items-center text-sm font-medium"><FiDownload className="mr-1.5"/> Download PDF</button>
                    <button onClick={() => setIsPreviewModalOpen(false)} className="text-gray-500 hover:text-red-500 text-2xl leading-none">&times;</button>
                  </div>
                </div>
                
                {/* Modal Body / Printable Area */}
                <div className="overflow-y-auto p-4 md:p-8 print:p-0 print:overflow-visible">
                  <div ref={reportRef} className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 print:shadow-none print:border-none print:p-0 text-gray-900 dark:text-gray-100 mx-auto max-w-[900px]">
                    
                    {/* Top Section */}
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center space-x-4">
                        {settings?.logo ? (
                          <img src={settings.logo} alt="Logo" className="w-16 h-16 object-contain" />
                        ) : (
                          <LuBriefcase className="text-primary opacity-50" size={32} />
                        )}
                        <h1 className="text-2xl font-bold tracking-wider text-[#0A3D91] dark:text-blue-400">{settings?.companyName || 'INVONIXTT'}</h1>
                      </div>
                      <div className="text-right">
                        <h2 className="text-3xl font-bold italic text-[#0A3D91] dark:text-blue-400">{ (currentFilters.reportType || 'Revenue Report').toUpperCase() }</h2>
                      </div>
                    </div>

                    <div className="border-t-[3px] border-[#0A3D91] my-4"></div>

                    {/* Report Information Grid */}
                    <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm bg-slate-50 dark:bg-gray-800/50 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                      <div><span className="text-slate-500 dark:text-gray-400 w-36 inline-block">Generated By:</span> <span className="font-bold text-slate-900 dark:text-white">InvonixTT</span></div>
                      <div><span className="text-slate-500 dark:text-gray-400 w-36 inline-block">Report Type:</span> <span className="font-bold text-slate-900 dark:text-white">{currentFilters.reportType || 'Revenue Report'}</span></div>
                      <div><span className="text-slate-500 dark:text-gray-400 w-36 inline-block">Generated Date:</span> <span className="font-bold text-slate-900 dark:text-white">{format(new Date(), 'MMM dd, yyyy')}</span></div>
                      <div><span className="text-slate-500 dark:text-gray-400 w-36 inline-block">Selected Customer:</span> <span className="font-bold text-slate-900 dark:text-white">{currentFilters.customerId && currentFilters.customerId !== 'all' ? customersList.find(c => String(c.id) === String(currentFilters.customerId))?.name || 'Selected Customer' : 'All Customers'}</span></div>
                      <div><span className="text-slate-500 dark:text-gray-400 w-36 inline-block">Generated Time:</span> <span className="font-bold text-slate-900 dark:text-white">{format(new Date(), 'hh:mm a')}</span></div>
                      <div><span className="text-slate-500 dark:text-gray-400 w-36 inline-block">Date Range:</span> <span className="font-bold text-slate-900 dark:text-white">{currentFilters.startDate && currentFilters.endDate ? `${currentFilters.startDate} to ${currentFilters.endDate}` : (currentFilters.dateFilterPreset || 'All Time')}</span></div>
                    </div>

                    {/* Summary Cards */}
                    <div className="mb-6">
                      <h3 className="italic font-bold text-[#0A3D91] text-xs uppercase mb-3 tracking-wider">Summary</h3>
                      {currentFilters.reportType === 'Invoice Report' ? (
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Total Invoices Generated</p>
                            <p className="text-lg font-bold text-[#0A3D91] dark:text-blue-400">{summaryData.totalInvoices}</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Paid Invoices</p>
                            <p className="text-lg font-bold text-green-600 dark:text-green-400">{summaryData.paidInvoices}</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Pending Invoices</p>
                            <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{summaryData.pendingInvoices}</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Cancelled Invoices</p>
                            <p className="text-lg font-bold text-red-600 dark:text-red-400">{summaryData.cancelledInvoices}</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Total Revenue</p>
                            <p className="text-lg font-bold text-[#0A3D91] dark:text-blue-400">{formatINR(summaryData.totalRevenue)}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Total Revenue</p>
                            <p className="text-xl font-bold text-[#0A3D91] dark:text-blue-400">{formatINR(summaryData.totalRevenue)}</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Total Invoices</p>
                            <p className="text-xl font-bold text-[#0A3D91] dark:text-blue-400">{summaryData.totalInvoices}</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Average Invoice Value</p>
                            <p className="text-xl font-bold text-[#0A3D91] dark:text-blue-400">{formatINR(summaryData.avgInvoiceValue)}</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 p-3 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-gray-400 mb-1">Highest Invoice Amount</p>
                            <p className="text-xl font-bold text-[#0A3D91] dark:text-blue-400">{formatINR(summaryData.highestInvoiceAmount)}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Report Table */}
                    <div className="mb-6">
                      <h3 className="italic font-bold text-[#0A3D91] text-xs uppercase mb-3 tracking-wider">Report Details</h3>
                      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-gray-700">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead className="bg-[#0A3D91] text-white italic font-bold">
                            {currentFilters.reportType === 'Invoice Report' ? (
                              <tr>
                                <th className="py-2.5 px-3">Invoice Number</th>
                                <th className="py-2.5 px-3">Customer</th>
                                <th className="py-2.5 px-3">Company</th>
                                <th className="py-2.5 px-3">Invoice Date</th>
                                <th className="py-2.5 px-3">Due Date</th>
                                <th className="py-2.5 px-3">Payment Mode</th>
                                <th className="py-2.5 px-3 text-center">Status</th>
                                <th className="py-2.5 px-3 text-right">Amount</th>
                              </tr>
                            ) : (
                              <tr>
                                <th className="py-2.5 px-3">Invoice Number</th>
                                <th className="py-2.5 px-3">Invoice Date</th>
                                <th className="py-2.5 px-3">Customer</th>
                                <th className="py-2.5 px-3">Company</th>
                                <th className="py-2.5 px-3">Payment Mode</th>
                                <th className="py-2.5 px-3 text-right">Amount</th>
                              </tr>
                            )}
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-gray-700">
                            {summaryData.invoices && summaryData.invoices.length > 0 ? (
                              summaryData.invoices.map((inv, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-gray-900 dark:text-gray-100">{inv.invoiceNumber || inv.id}</td>
                                  {currentFilters.reportType === 'Invoice Report' ? (
                                    <>
                                      <td className="py-2.5 px-3 text-gray-800 dark:text-gray-200">{inv.customerName || 'N/A'}</td>
                                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">{inv.companyName || '-'}</td>
                                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">{inv.invoiceDate ? format(new Date(inv.invoiceDate), 'MMM dd, yyyy') : 'N/A'}</td>
                                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">{inv.dueDate ? format(new Date(inv.dueDate), 'MMM dd, yyyy') : 'N/A'}</td>
                                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">{inv.paymentMode || 'N/A'}</td>
                                      <td className="py-2.5 px-3 text-center">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                          ['Paid', 'Completed'].includes(inv.status) ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                          ['Pending', 'Draft'].includes(inv.status) ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                          'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                        }`}>
                                          {inv.status}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3 text-right font-semibold text-[#0A3D91] dark:text-blue-400">{formatINR(inv.grandTotal || inv.amount || 0)}</td>
                                    </>
                                  ) : (
                                    <>
                                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">{inv.invoiceDate ? format(new Date(inv.invoiceDate), 'MMM dd, yyyy') : 'N/A'}</td>
                                      <td className="py-2.5 px-3 text-gray-800 dark:text-gray-200">{inv.customerName || 'N/A'}</td>
                                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">{inv.companyName || '-'}</td>
                                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">{inv.paymentMode || 'N/A'}</td>
                                      <td className="py-2.5 px-3 text-right font-semibold text-[#0A3D91] dark:text-blue-400">{formatINR(inv.grandTotal || inv.amount || 0)}</td>
                                    </>
                                  )}
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="8" className="py-6 text-center text-gray-500">No records found for the selected filters.</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Footer Summary Box */}
                    <div className="bg-blue-50 dark:bg-gray-800/80 border border-blue-200 dark:border-gray-700 p-4 rounded-lg flex flex-wrap justify-around text-xs gap-3 mb-6">
                      {currentFilters.reportType === 'Invoice Report' ? (
                        <>
                          <div><span className="text-gray-600 dark:text-gray-400">Total Invoices:</span> <span className="font-bold text-[#0A3D91] dark:text-blue-400">{summaryData.totalInvoices}</span></div>
                          <div><span className="text-gray-600 dark:text-gray-400">Total Revenue:</span> <span className="font-bold text-[#0A3D91] dark:text-blue-400">{formatINR(summaryData.totalRevenue)}</span></div>
                        </>
                      ) : (
                        <>
                          <div><span className="text-gray-600 dark:text-gray-400">Total Revenue:</span> <span className="font-bold text-[#0A3D91] dark:text-blue-400">{formatINR(summaryData.totalRevenue)}</span></div>
                          <div><span className="text-gray-600 dark:text-gray-400">Number of Invoices:</span> <span className="font-bold text-[#0A3D91] dark:text-blue-400">{summaryData.totalInvoices}</span></div>
                        </>
                      )}
                      <div><span className="text-gray-600 dark:text-gray-400">Report Generated Date:</span> <span className="font-bold text-[#0A3D91] dark:text-blue-400">{format(new Date(), 'MMM dd, yyyy')}</span></div>
                      <div><span className="text-gray-600 dark:text-gray-400">Report Generated Time:</span> <span className="font-bold text-[#0A3D91] dark:text-blue-400">{format(new Date(), 'hh:mm a')}</span></div>
                      <div><span className="text-gray-600 dark:text-gray-400">Generated By:</span> <span className="font-bold text-[#0A3D91] dark:text-blue-400">InvonixTT</span></div>
                    </div>

                    {/* Footer Branding */}
                    <div className="pt-4 border-t border-slate-200 dark:border-gray-700 text-center text-xs text-slate-500 dark:text-gray-400">
                      <p>Generated by:</p>
                      <p className="font-bold italic text-[#0A3D91] dark:text-blue-400 text-sm mt-0.5">InvonixTT</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-20 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
            <FiFileText size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Report Generated Yet</h2>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Please select your desired filters above and click "Generate Report" to view analytics and download PDFs.</p>
        </div>
      )}

      {/* Report Table Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Generated Reports History</h2>
        </div>
        <ReportTable 
          reports={reports} 
          onView={handleView} 
          onDelete={handleDelete} 
        />
        {reports.length > 0 && (
          <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
            <span>Showing {reports.length} reports</span>
            <div className="flex space-x-2">
              <button className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">Prev</button>
              <button className="px-3 py-1 rounded bg-primary text-white">1</button>
              <button className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Drawer */}
      <ReportDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        report={selectedReport} 
      />

    </motion.div>
  );
};

export default Reports;
