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

// Create styles mimicking the Tailwind CSS used in InvoiceDocument
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#111827',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  companyInfo: {
    flexDirection: 'row',
  },
  logoContainer: {
    width: 75,
    height: 75,
    marginRight: 16,
  },
  logo: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  companyDetails: {
    justifyContent: 'center',
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0A3D91',
    marginBottom: 4,
  },
  textRow: {
    marginBottom: 2,
  },
  invoiceTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
    marginBottom: 12,
    textAlign: 'right',
  },
  invoiceDetailsGrid: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  invoiceDetailsCol1: {
    marginRight: 8,
    textAlign: 'right',
    color: '#374151',
  },
  invoiceDetailsCol2: {
    textAlign: 'left',
    width: 80,
  },
  detailRow: {
    marginBottom: 4,
    minHeight: 12,
  },
  divider: {
    borderTopWidth: 2,
    borderTopColor: '#0A3D91',
    marginVertical: 16,
  },
  billingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  billTo: {
    width: '50%',
    paddingRight: 20,
  },
  orderDetails: {
    width: '50%',
    paddingLeft: 10,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
    fontSize: 10,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  clientName: {
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
    fontSize: 14,
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  infoLabel: {
    width: 60,
    color: '#4b5563',
  },
  infoValue: {
    flex: 1,
  },
  table: {
    width: '100%',
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#0A3D91',
    color: '#ffffff',
    fontStyle: 'italic',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
  },
  colSNo: { width: '8%', padding: 6 },
  colDesc: { width: '32%', padding: 6 },
  colQty: { width: '10%', padding: 6, textAlign: 'center' },
  colPrice: { width: '15%', padding: 6, textAlign: 'right' },
  colDiscount: { width: '10%', padding: 6, textAlign: 'right' },
  colTax: { width: '10%', padding: 6, textAlign: 'right' },
  colTotal: { width: '15%', padding: 6, textAlign: 'right' },
  headerText: {
    fontWeight: 'bold',
    fontSize: 9,
  },
  totalsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 30,
  },
  totalsBox: {
    width: 200,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#eff6ff',
    padding: 8,
    marginTop: 4,
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
  },
  noteSection: {
    marginBottom: 30,
  },
  noteTitle: {
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
    marginBottom: 4,
  },
  noteText: {
    color: '#111827',
  },
  latePaymentNotice: {
    backgroundColor: '#FFF8E6',
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    padding: 8,
    marginBottom: 20,
  },
  latePaymentTitle: {
    fontWeight: 'bold',
    fontSize: 10,
    color: '#333333',
    marginBottom: 2,
  },
  latePaymentText: {
    fontSize: 9,
    color: '#333333',
  },
  signatureSection: {
    flexDirection: 'column',
    marginBottom: 30,
  },
  signatureLine: {
    width: 150,
    borderBottomWidth: 1,
    borderBottomColor: '#9ca3af',
    marginBottom: 4,
  },
  signatureText: {
    fontSize: 8,
    color: '#6b7280',
  },
  dateLineContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 30,
    width: 150,
  },
  dateLineText: {
    fontSize: 8,
    color: '#6b7280',
    marginRight: 6,
  },
  dateLine: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#9ca3af',
  },
  footer: {
    textAlign: 'center',
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0A3D91',
  }
});

const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    return format(new Date(dateString), 'MMM dd, yyyy');
  } catch (e) {
    return String(dateString || '');
  }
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

const InvoicePDF = ({
  settings = {},
  invoiceData = {},
  items = [],
  totals = {},
  isSubscription = false,
}) => {
  const logoSrc = resolveLogoSrc(settings?.logo);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.companyInfo}>
            <View style={styles.logoContainer}>
              <Image 
                style={styles.logo} 
                src={logoSrc} 
              />
            </View>
            <View style={styles.companyDetails}>
              <Text style={styles.companyName}>{settings?.companyName || 'Tech Turf'}</Text>
              <Text style={styles.textRow}>{settings?.address || ''}</Text>
              <Text style={styles.textRow}>{settings?.phone ? `Phone: ${settings.phone}` : ''}</Text>
              <Text style={styles.textRow}>{settings?.email ? `Email: ${settings.email}` : ''}</Text>
            </View>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <View style={styles.invoiceDetailsGrid}>
              <View style={styles.invoiceDetailsCol1}>
                <Text style={styles.detailRow}>Invoice No:</Text>
                <Text style={styles.detailRow}>Invoice Date:</Text>
                <Text style={styles.detailRow}>Date of Purchase:</Text>
                <Text style={styles.detailRow}>Due Date:</Text>
              </View>
              <View style={styles.invoiceDetailsCol2}>
                <Text style={[styles.detailRow, { fontWeight: 'bold' }]}>{String(invoiceData?.invoiceNumber || '')}</Text>
                <Text style={styles.detailRow}>{formatDate(invoiceData?.invoiceDate)}</Text>
                <Text style={styles.detailRow}>{formatDate(invoiceData?.purchaseDate)}</Text>
                <Text style={styles.detailRow}>{formatDate(invoiceData?.dueDate)}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Billing Info */}
        <View style={styles.billingSection}>
          <View style={styles.billTo}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text style={styles.clientName}>{invoiceData?.companyName || invoiceData?.customerName || ''}</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Attn:</Text>
              <Text style={styles.infoValue}>{invoiceData?.contactPerson || ''}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Address:</Text>
              <Text style={styles.infoValue}>{invoiceData?.address || ''}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone:</Text>
              <Text style={styles.infoValue}>{invoiceData?.phone || ''}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={styles.infoValue}>{invoiceData?.email || ''}</Text>
            </View>
          </View>
          <View style={styles.orderDetails}>
            <Text style={styles.sectionTitle}>Order Details</Text>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { width: 85 }]}>Mode of Order:</Text>
              <Text style={styles.infoValue}>{invoiceData?.orderMode || ''}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { width: 85 }]}>Mode of Payment:</Text>
              <Text style={styles.infoValue}>{invoiceData?.paymentMode || ''}</Text>
            </View>
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.colSNo, styles.headerText]}>S.No</Text>
            <Text style={[styles.colDesc, styles.headerText]}>Description</Text>
            <Text style={[styles.colQty, styles.headerText]}>Qty</Text>
            <Text style={[styles.colPrice, styles.headerText]}>Actual Price</Text>
            <Text style={[styles.colDiscount, styles.headerText]}>Discount</Text>
            <Text style={[styles.colTax, styles.headerText]}>Tax (%)</Text>
            <Text style={[styles.colTotal, styles.headerText]}>Subtotal</Text>
          </View>
          {(Array.isArray(items) ? items : []).map((item, index) => (
            <View key={item.id || index} style={styles.tableRow}>
              <Text style={styles.colSNo}>{index + 1}</Text>
              <Text style={styles.colDesc}>{item.description || ''}</Text>
              <Text style={styles.colQty}>{item.quantity || 0}</Text>
              <Text style={styles.colPrice}>{formatINR(item.unitPrice || 0)}</Text>
              <Text style={styles.colDiscount}>{formatINR(item.discount || item.discountAmt || 0)}</Text>
              <Text style={styles.colTax}>{item.taxPercentage || item.tax || 0}%</Text>
              <Text style={styles.colTotal}>{formatINR(item.rowTotal || item.subtotal || 0)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsContainer}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text>Subtotal (before tax)</Text>
              <Text>{formatINR(totals?.subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text>Discount</Text>
              <Text>-{formatINR(totals?.discount)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text>Tax</Text>
              <Text>{formatINR(totals?.tax)}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text>TOTAL DUE</Text>
              <Text>{formatINR(totals?.grandTotal)}</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.noteSection}>
          <Text style={styles.noteTitle}>Note:</Text>
          <Text style={styles.noteText}>{invoiceData?.note || ''}</Text>
        </View>

        {/* Subscription Notice */}
        {isSubscription ? (
          <View style={styles.latePaymentNotice}>
            <Text style={styles.latePaymentTitle}>Late Payment Notice</Text>
            <Text style={styles.latePaymentText}>
              A late payment fee of 2%–5% may be applied to overdue invoices in accordance with the company's Terms & Conditions.
            </Text>
          </View>
        ) : null}

        {/* Signature */}
        <View style={styles.signatureSection}>
          <View>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureText}>Authorized Signature</Text>
          </View>
          <View style={styles.dateLineContainer}>
            <Text style={styles.dateLineText}>Date:</Text>
            <View style={styles.dateLine} />
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>Thank you for your business!</Text>
        
      </Page>
    </Document>
  );
};

export default InvoicePDF;
