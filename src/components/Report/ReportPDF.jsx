import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, Font } from '@react-pdf/renderer';
import { formatINR } from '../../utils/currencyFormatter';
import defaultLogo from '../../assets/images/logo.png';
import { format } from 'date-fns';

const getFontUrl = (fontPath) => {
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    return `${window.location.origin}${fontPath}`;
  }
  return fontPath;
};

const resolveLogoSrc = (logo) => {
  if (logo && typeof logo === 'string' && logo.trim().length > 0) {
    const trimmed = logo.trim();
    if (trimmed.startsWith('data:') || trimmed.startsWith('http:') || trimmed.startsWith('https:') || trimmed.startsWith('/')) {
      return trimmed;
    }
  }
  return defaultLogo;
};

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#111827',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  companyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    width: 60,
    height: 60,
    marginRight: 12,
  },
  logo: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0A3D91',
  },
  reportTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
    textAlign: 'right',
  },
  divider: {
    borderTopWidth: 2,
    borderTopColor: '#0A3D91',
    marginVertical: 12,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  infoCol: {
    width: '50%',
    flexDirection: 'row',
    marginBottom: 4,
  },
  infoLabel: {
    width: 110,
    color: '#64748B',
  },
  infoValue: {
    fontWeight: 'bold',
    color: '#0F172A',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryBox: {
    flex: 1,
    marginHorizontal: 3,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 8,
    borderRadius: 4,
    textAlign: 'center',
  },
  summaryLabel: {
    fontSize: 8,
    color: '#64748B',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0A3D91',
  },
  table: {
    width: '100%',
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#0A3D91',
    color: '#FFFFFF',
    fontStyle: 'italic',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerText: {
    fontWeight: 'bold',
    fontSize: 8,
    padding: 5,
    color: '#FFFFFF',
  },
  cellText: {
    fontSize: 8,
    padding: 5,
    color: '#1E293B',
  },
  footerSummaryBox: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    padding: 10,
    borderRadius: 4,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  footerSummaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerSummaryLabel: {
    fontSize: 8.5,
    color: '#475569',
    marginRight: 4,
  },
  footerSummaryVal: {
    fontSize: 9.5,
    fontWeight: 'bold',
    color: '#0A3D91',
  },
  footerLine: {
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
    paddingTop: 10,
    textAlign: 'center',
  },
  footerText: {
    fontSize: 8,
    color: '#64748B',
  },
  footerBrand: {
    fontSize: 9,
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
    marginTop: 2,
  }
});

const formatDate = (d) => {
  if (!d) return 'N/A';
  try {
    return format(new Date(d), 'MMM dd, yyyy');
  } catch (e) {
    return String(d);
  }
};

const ReportPDF = ({ settings, currentFilters = {}, summaryData = {}, customerName = 'All Customers' }) => {
  const logoSrc = resolveLogoSrc(settings?.logo);
  const reportType = currentFilters?.reportType || 'Revenue Report';
  const isRevenueReport = reportType === 'Revenue Report';
  const generatedDate = format(new Date(), 'MMM dd, yyyy');
  const generatedTime = format(new Date(), 'hh:mm a');

  const dateRangeStr = currentFilters?.startDate && currentFilters?.endDate 
    ? `${currentFilters.startDate} to ${currentFilters.endDate}` 
    : (currentFilters?.dateFilterPreset || 'All Time');

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        
        {/* Top Section */}
        <View style={styles.headerContainer}>
          <View style={styles.companyInfo}>
            <View style={styles.logoContainer}>
              <Image style={styles.logo} src={logoSrc} />
            </View>
            <Text style={styles.companyName}>{settings?.companyName || 'INVONIXTT'}</Text>
          </View>
          <View>
            <Text style={styles.reportTitle}>{reportType.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Report Information */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Generated By:</Text>
            <Text style={styles.infoValue}>InvonixTT</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Report Type:</Text>
            <Text style={styles.infoValue}>{reportType}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Generated Date:</Text>
            <Text style={styles.infoValue}>{generatedDate}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Selected Customer:</Text>
            <Text style={styles.infoValue}>{customerName}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Generated Time:</Text>
            <Text style={styles.infoValue}>{generatedTime}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Date Range:</Text>
            <Text style={styles.infoValue}>{dateRangeStr}</Text>
          </View>
        </View>

        {/* Summary Section */}
        <Text style={styles.sectionHeader}>SUMMARY</Text>
        <View style={styles.summaryGrid}>
          {isRevenueReport ? (
            <>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Total Revenue</Text>
                <Text style={styles.summaryValue}>{formatINR(summaryData?.totalRevenue || 0)}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Total Invoices</Text>
                <Text style={styles.summaryValue}>{summaryData?.totalInvoices || 0}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Average Invoice Value</Text>
                <Text style={styles.summaryValue}>{formatINR(summaryData?.avgInvoiceValue || 0)}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Highest Invoice Amount</Text>
                <Text style={styles.summaryValue}>{formatINR(summaryData?.highestInvoiceAmount || 0)}</Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Total Invoices Generated</Text>
                <Text style={styles.summaryValue}>{summaryData?.totalInvoices || 0}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Paid Invoices</Text>
                <Text style={styles.summaryValue}>{summaryData?.paidInvoices || 0}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Pending Invoices</Text>
                <Text style={styles.summaryValue}>{summaryData?.pendingInvoices || 0}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Cancelled Invoices</Text>
                <Text style={styles.summaryValue}>{summaryData?.cancelledInvoices || 0}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Total Revenue</Text>
                <Text style={styles.summaryValue}>{formatINR(summaryData?.totalRevenue || 0)}</Text>
              </View>
            </>
          )}
        </View>

        {/* Table Section */}
        <Text style={styles.sectionHeader}>REPORT DETAILS</Text>
        <View style={styles.table}>
          {isRevenueReport ? (
            <>
              <View style={styles.tableHeader}>
                <Text style={[styles.headerText, { width: '16%' }]}>Invoice Number</Text>
                <Text style={[styles.headerText, { width: '14%' }]}>Invoice Date</Text>
                <Text style={[styles.headerText, { width: '22%' }]}>Customer</Text>
                <Text style={[styles.headerText, { width: '20%' }]}>Company</Text>
                <Text style={[styles.headerText, { width: '14%' }]}>Payment Mode</Text>
                <Text style={[styles.headerText, { width: '14%', textAlign: 'right' }]}>Amount</Text>
              </View>
              {(summaryData?.invoices || []).map((inv, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <Text style={[styles.cellText, { width: '16%', fontWeight: 'bold' }]}>{inv.invoiceNumber || inv.id}</Text>
                  <Text style={[styles.cellText, { width: '14%' }]}>{formatDate(inv.invoiceDate)}</Text>
                  <Text style={[styles.cellText, { width: '22%' }]}>{inv.customerName || 'N/A'}</Text>
                  <Text style={[styles.cellText, { width: '20%' }]}>{inv.companyName || '-'}</Text>
                  <Text style={[styles.cellText, { width: '14%' }]}>{inv.paymentMode || 'N/A'}</Text>
                  <Text style={[styles.cellText, { width: '14%', textAlign: 'right', fontWeight: 'bold' }]}>{formatINR(inv.grandTotal || inv.amount || 0)}</Text>
                </View>
              ))}
            </>
          ) : (
            <>
              <View style={styles.tableHeader}>
                <Text style={[styles.headerText, { width: '14%' }]}>Invoice Number</Text>
                <Text style={[styles.headerText, { width: '16%' }]}>Customer</Text>
                <Text style={[styles.headerText, { width: '16%' }]}>Company</Text>
                <Text style={[styles.headerText, { width: '12%' }]}>Invoice Date</Text>
                <Text style={[styles.headerText, { width: '12%' }]}>Due Date</Text>
                <Text style={[styles.headerText, { width: '12%' }]}>Payment Mode</Text>
                <Text style={[styles.headerText, { width: '8%', textAlign: 'center' }]}>Status</Text>
                <Text style={[styles.headerText, { width: '10%', textAlign: 'right' }]}>Amount</Text>
              </View>
              {(summaryData?.invoices || []).map((inv, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <Text style={[styles.cellText, { width: '14%', fontWeight: 'bold' }]}>{inv.invoiceNumber || inv.id}</Text>
                  <Text style={[styles.cellText, { width: '16%' }]}>{inv.customerName || 'N/A'}</Text>
                  <Text style={[styles.cellText, { width: '16%' }]}>{inv.companyName || '-'}</Text>
                  <Text style={[styles.cellText, { width: '12%' }]}>{formatDate(inv.invoiceDate)}</Text>
                  <Text style={[styles.cellText, { width: '12%' }]}>{formatDate(inv.dueDate)}</Text>
                  <Text style={[styles.cellText, { width: '12%' }]}>{inv.paymentMode || 'N/A'}</Text>
                  <Text style={[styles.cellText, { width: '8%', textAlign: 'center' }]}>{inv.status || 'N/A'}</Text>
                  <Text style={[styles.cellText, { width: '10%', textAlign: 'right', fontWeight: 'bold' }]}>{formatINR(inv.grandTotal || inv.amount || 0)}</Text>
                </View>
              ))}
            </>
          )}

          {(!summaryData?.invoices || summaryData.invoices.length === 0) ? (
            <View style={styles.tableRow}>
              <Text style={{ padding: 15, textAlign: 'center', width: '100%', color: '#6B7280' }}>
                No records found for the selected filters.
              </Text>
            </View>
          ) : null}
        </View>

        {/* Footer Summary */}
        <View style={styles.footerSummaryBox}>
          {isRevenueReport ? (
            <>
              <View style={styles.footerSummaryItem}>
                <Text style={styles.footerSummaryLabel}>Total Revenue:</Text>
                <Text style={styles.footerSummaryVal}>{formatINR(summaryData?.totalRevenue || 0)}</Text>
              </View>
              <View style={styles.footerSummaryItem}>
                <Text style={styles.footerSummaryLabel}>Number of Invoices:</Text>
                <Text style={styles.footerSummaryVal}>{summaryData?.totalInvoices || 0}</Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.footerSummaryItem}>
                <Text style={styles.footerSummaryLabel}>Total Invoices:</Text>
                <Text style={styles.footerSummaryVal}>{summaryData?.totalInvoices || 0}</Text>
              </View>
              <View style={styles.footerSummaryItem}>
                <Text style={styles.footerSummaryLabel}>Total Revenue:</Text>
                <Text style={styles.footerSummaryVal}>{formatINR(summaryData?.totalRevenue || 0)}</Text>
              </View>
            </>
          )}
          <View style={styles.footerSummaryItem}>
            <Text style={styles.footerSummaryLabel}>Report Generated Date:</Text>
            <Text style={styles.footerSummaryVal}>{generatedDate}</Text>
          </View>
          <View style={styles.footerSummaryItem}>
            <Text style={styles.footerSummaryLabel}>Report Generated Time:</Text>
            <Text style={styles.footerSummaryVal}>{generatedTime}</Text>
          </View>
          <View style={styles.footerSummaryItem}>
            <Text style={styles.footerSummaryLabel}>Generated By:</Text>
            <Text style={styles.footerSummaryVal}>InvonixTT</Text>
          </View>
        </View>

        {/* Footer Branding */}
        <View style={styles.footerLine}>
          <Text style={styles.footerText}>Generated by:</Text>
          <Text style={styles.footerBrand}>InvonixTT</Text>
        </View>

      </Page>
    </Document>
  );
};

export default ReportPDF;
