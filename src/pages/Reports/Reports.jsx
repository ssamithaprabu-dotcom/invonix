import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { FiDownload, FiFileText, FiUsers, FiFile } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { formatINR } from '../../utils/currencyFormatter';
import { LuIndianRupee, LuBriefcase } from 'react-icons/lu';
import html2pdf from 'html2pdf.js';
import { format } from 'date-fns';

import FilterCard from './components/FilterCard';
import SummaryCard from './components/SummaryCard';
import ChartsGrid from './components/ChartsGrid';
import ReportTable from './components/ReportTable';
import ReportDrawer from './components/ReportDrawer';

const Reports = () => {
  const { reports, setReports, customers, settings } = useContext(AppContext);
  const { token } = useContext(AuthContext);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  
  const [currentFilters, setCurrentFilters] = useState({});
  const [summaryData, setSummaryData] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [customersList, setCustomersList] = useState([]);

  const reportRef = useRef(null);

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
    fetchCustomers();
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
        
        // Add to generated reports history just for UI tracking
        const newReport = {
          id: `REP-00${reports.length + 1}`,
          name: `${filters.quickFilter || 'Custom Date'} Report`,
          type: 'Invoice Report',
          generatedBy: 'Current User',
          date: new Date().toISOString().split('T')[0],
          status: 'Ready'
        };
        setReports([newReport, ...reports]);
        toast.success('Report generated successfully!');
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

  const handleDelete = (id) => {
    if(window.confirm('Delete this report?')) {
      setReports(reports.filter(r => r.id !== id));
      toast.success('Report deleted');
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

    setIsExporting(true);
    const toastId = toast.loading('Generating PDF...');
    
    setTimeout(() => {
      const element = reportRef.current;
      if (!element) {
        toast.error('Failed to download PDF.', { id: toastId });
        setIsExporting(false);
        return;
      }
      
      const isDark = document.documentElement.classList.contains('dark');
      if (isDark) document.documentElement.classList.remove('dark');
      
      const opt = {
        margin:       0.5,
        filename:     `Report_${format(new Date(), 'yyyy-MM-dd')}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'a4', orientation: 'landscape' }
      };

      try {
        html2pdf().set(opt).from(element).save().then(() => {
          if (isDark) document.documentElement.classList.add('dark');
          toast.success('PDF generated successfully!', { id: toastId });
          setIsExporting(false);
        }).catch(() => {
          if (isDark) document.documentElement.classList.add('dark');
          toast.error('Failed to download PDF.', { id: toastId });
          setIsExporting(false);
        });
      } catch (error) {
        if (isDark) document.documentElement.classList.add('dark');
        toast.error('Failed to download PDF.', { id: toastId });
        setIsExporting(false);
      }
    }, 800);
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
          <p className="text-gray-500 dark:text-gray-400 mt-1">Generate, analyze and export business reports.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleDownloadPDF} disabled={isExporting || isFetching || !summaryData} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium flex items-center transition-colors disabled:opacity-50">
            <FiDownload className="mr-2" /> {isExporting ? 'Exporting...' : 'Download PDF'}
          </button>
          <button onClick={handleGenerate} disabled={isFetching} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 font-medium transition-colors shadow-sm disabled:opacity-50">
            {isFetching ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <FilterCard customers={customersList} onApply={handleApplyFilters} />

      {/* Printable Area Wrapper */}
      {isFetching ? (
        <div className="flex justify-center p-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : summaryData && summaryData.totalInvoices === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-20 text-center">
          <p className="text-gray-500 dark:text-gray-400 font-medium">No report data available for the selected period.</p>
        </div>
      ) : summaryData ? (
        <div ref={reportRef} className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 ${isExporting ? 'p-8' : ''}`}>
          
          {/* PDF Header - Only visible during export */}
          {isExporting && (
            <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-6 flex justify-between items-start">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 border-2 border-primary rounded-full flex items-center justify-center bg-gray-50 shrink-0 overflow-hidden">
                  {settings?.logo ? (
                    <img src={settings.logo} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <LuBriefcase className="text-primary opacity-50" size={24} />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tech Turf</h2>
                  <p className="text-sm text-gray-500 whitespace-pre-line">{settings?.address}</p>
                  <p className="text-sm text-gray-500">Phone: {settings?.phone} | Email: {settings?.email}</p>
                </div>
              </div>
              <div className="text-right">
                <h1 className="text-3xl font-bold text-primary mb-2">Business Report</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Generated Date: {format(new Date(), 'MMM dd, yyyy')}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Date Range: {currentFilters.quickFilter || 'All Time'}</p>
              </div>
            </div>
          )}

          {/* Summary Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <SummaryCard title="Total Invoices" value={summaryData.totalInvoices} icon={<FiFileText />} delay={0.1} />
            <SummaryCard title="Total Revenue" value={formatINR(summaryData.totalRevenue)} icon={<LuIndianRupee />} delay={0.2} />
            <SummaryCard title="Paid Invoices" value={summaryData.paidInvoices} icon={<FiFile />} delay={0.3} />
            <SummaryCard title="Total Customers" value={summaryData.totalCustomers} icon={<FiUsers />} delay={0.4} />
          </div>

          {/* Graph Section */}
          <ChartsGrid summaryData={summaryData} />
          
          {isExporting && (
            <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 text-center text-sm text-gray-500">
              <p>This is a computer-generated document. No signature is required.</p>
              <p>Tech Turf • InvonixTT Report • {format(new Date(), 'yyyy')}</p>
            </div>
          )}
        </div>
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
