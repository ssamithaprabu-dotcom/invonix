import React from 'react';
import { pdf } from '@react-pdf/renderer';
import InvoicePDF from './src/components/Invoice/InvoicePDF.jsx';

async function testPdf() {
  try {
    console.log('Testing InvoicePDF generation...');

    const sampleSettings = {
      companyName: 'Tech Turf',
      logo: '',
      address: '123 Business Avenue',
      phone: '+91 98765 43210',
      email: 'contact@techturf.com',
      gstNumber: '33BBBBB1111B2Z6'
    };

    const sampleInvoiceData = {
      invoiceNumber: 'INV-2026-07-001',
      invoiceDate: '2026-07-21',
      purchaseDate: '2026-07-21',
      dueDate: '2026-07-28',
      customerName: 'Acme Corp',
      companyName: 'Acme Corp',
      contactPerson: 'John Smith',
      address: '456 Client Ave',
      phone: '9876543210',
      email: 'acme@test.com',
      gstNumber: '',
      orderMode: 'Online',
      paymentMode: 'UPI',
      note: 'Thank you!'
    };

    const sampleItems = [
      { id: 1, description: 'Product A', quantity: 2, unitPrice: 500, discount: 50, taxPercentage: 18, rowTotal: 1121 }
    ];

    const sampleTotals = {
      subtotal: 1000,
      discount: 50,
      tax: 171,
      grandTotal: 1121
    };

    const doc = React.createElement(InvoicePDF, {
      settings: sampleSettings,
      invoiceData: sampleInvoiceData,
      items: sampleItems,
      totals: sampleTotals,
      isSubscription: true
    });

    const instance = pdf(doc);
    const buffer = await instance.toBuffer();
    console.log('✅ PDF generated successfully! Buffer length:', buffer.length);
    process.exit(0);
  } catch (err) {
    console.error('❌ PDF generation failed with error:', err);
    process.exit(1);
  }
}

testPdf();
