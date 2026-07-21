/**
 * Centralized PDF Payload Normalizer Helper for InvonixTT
 * Ensures all PDF generation components receive complete, validated, non-null data.
 */

export const prepareInvoicePDFPayload = ({
  invoiceData = {},
  settings = {},
  customer = {},
  items = [],
  totals = {}
} = {}) => {
  // 1. Settings / Company Details
  const companyDetails = {
    companyName: settings?.companyName || settings?.name || 'InvonixTT',
    address: settings?.address || '',
    phone: settings?.phone || '',
    email: settings?.email || '',
    logo: settings?.logo || ''
  };

  // 2. Normalized Invoice Information
  const normalizedInvoice = {
    invoiceNumber: invoiceData?.invoiceNumber || invoiceData?.invoice_number || invoiceData?.id || 'INV-0000',
    invoiceDate: invoiceData?.invoiceDate || invoiceData?.invoice_date || new Date().toISOString(),
    purchaseDate: invoiceData?.purchaseDate || invoiceData?.purchase_date || invoiceData?.invoiceDate || invoiceData?.invoice_date || new Date().toISOString(),
    dueDate: invoiceData?.dueDate || invoiceData?.due_date || new Date().toISOString(),
    companyName: invoiceData?.companyName || invoiceData?.company_name || customer?.company || customer?.company_name || '',
    customerName: invoiceData?.customerName || invoiceData?.customer_name || customer?.name || customer?.customer_name || '',
    contactPerson: invoiceData?.contactPerson || invoiceData?.contact_person || customer?.contact_person || customer?.contactPerson || customer?.name || '',
    address: invoiceData?.address || customer?.address || '',
    phone: invoiceData?.phone || customer?.phone || customer?.mobile_number || '',
    email: invoiceData?.email || customer?.email || '',
    orderMode: invoiceData?.orderMode || invoiceData?.order_mode || 'Online',
    paymentMode: invoiceData?.paymentMode || invoiceData?.payment_mode || 'Bank Transfer',
    note: invoiceData?.note || invoiceData?.notes || 'Thank you for your business!'
  };

  // 3. Normalized Line Items Array
  const rawItems = Array.isArray(items) && items.length > 0 
    ? items 
    : (Array.isArray(invoiceData?.items) ? invoiceData.items : []);

  const normalizedItems = rawItems.map((item, idx) => ({
    id: item?.id || idx + 1,
    description: item?.description || item?.product_name || item?.name || 'Item Description',
    quantity: Number(item?.quantity || item?.qty || 1),
    unitPrice: Number(item?.unitPrice || item?.unit_price || item?.price || 0),
    discount: Number(item?.discount || item?.discount_amount || item?.discountAmt || 0),
    taxPercentage: Number(item?.taxPercentage || item?.tax_percentage || item?.tax || 0),
    rowTotal: Number(item?.rowTotal || item?.subtotal || item?.total || 0)
  }));

  // 4. Normalized Totals
  let calculatedSubtotal = totals?.subtotal;
  let calculatedDiscount = totals?.discount;
  let calculatedTax = totals?.tax;
  let calculatedGrandTotal = totals?.grandTotal;

  if (calculatedSubtotal === undefined) {
    calculatedSubtotal = normalizedItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  }
  if (calculatedDiscount === undefined) {
    calculatedDiscount = normalizedItems.reduce((sum, item) => sum + item.discount, 0);
  }
  if (calculatedTax === undefined) {
    calculatedTax = normalizedItems.reduce((sum, item) => {
      const taxable = (item.quantity * item.unitPrice) - item.discount;
      return sum + (taxable * (item.taxPercentage / 100));
    }, 0);
  }
  if (calculatedGrandTotal === undefined) {
    calculatedGrandTotal = (calculatedSubtotal - calculatedDiscount) + calculatedTax;
  }

  const normalizedTotals = {
    subtotal: Number(calculatedSubtotal || 0),
    discount: Number(calculatedDiscount || 0),
    tax: Number(calculatedTax || 0),
    grandTotal: Number(calculatedGrandTotal || 0)
  };

  // 5. Derive Subscription Notice boolean
  const isSubscription = Boolean(
    invoiceData?.isSubscription || 
    customer?.subscription === 'Yes' || 
    customer?.is_subscription === 1 || 
    invoiceData?.subscription === 'Yes'
  );

  return {
    companyDetails,
    invoiceData: normalizedInvoice,
    items: normalizedItems,
    totals: normalizedTotals,
    isSubscription
  };
};

export const prepareReportPDFPayload = ({
  summaryData = {},
  settings = {},
  filters = {}
} = {}) => {
  const companyDetails = {
    companyName: settings?.companyName || settings?.name || 'INVONIXTT',
    logo: settings?.logo || ''
  };

  const reportType = filters?.reportType || 'Revenue Report';
  const customerName = filters?.customerName || (
    filters?.customerId && filters?.customerId !== 'all'
      ? filters.customerName || 'Selected Customer'
      : 'All Customers'
  );

  const startDate = filters?.startDate || '';
  const endDate = filters?.endDate || '';
  const dateFilterPreset = filters?.dateFilterPreset || 'All Time';

  const normalizedInvoices = (Array.isArray(summaryData?.invoices) ? summaryData.invoices : []).map(inv => ({
    id: inv.id || inv.invoiceNumber || 'INV-000',
    invoiceNumber: inv.invoiceNumber || inv.id || 'INV-000',
    invoiceDate: inv.invoiceDate || inv.created_at || '',
    dueDate: inv.dueDate || inv.due_date || '',
    customerName: inv.customerName || inv.customer_name || 'N/A',
    companyName: inv.companyName || inv.company_name || '-',
    paymentMode: inv.paymentMode || inv.payment_mode || 'N/A',
    status: inv.status || 'Completed',
    grandTotal: Number(inv.grandTotal || inv.amount || inv.total_amount || 0)
  }));

  const normalizedSummary = {
    totalRevenue: Number(summaryData?.totalRevenue || 0),
    totalInvoices: Number(summaryData?.totalInvoices || 0),
    avgInvoiceValue: Number(summaryData?.avgInvoiceValue || 0),
    highestInvoiceAmount: Number(summaryData?.highestInvoiceAmount || 0),
    paidInvoices: Number(summaryData?.paidInvoices || 0),
    pendingInvoices: Number(summaryData?.pendingInvoices || 0),
    cancelledInvoices: Number(summaryData?.cancelledInvoices || 0),
    invoices: normalizedInvoices
  };

  return {
    companyDetails,
    summaryData: normalizedSummary,
    reportType,
    customerName,
    startDate,
    endDate,
    dateFilterPreset
  };
};
