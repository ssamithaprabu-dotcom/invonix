import React from 'react';
import { LuPlus, LuTrash2, LuCopy, LuBriefcase } from 'react-icons/lu';
import { formatINR } from '../../utils/currencyFormatter';
import defaultLogo from '../../assets/images/logo.png';

const InvoiceDocument = ({
  settings,
  invoiceData,
  handleDataChange,
  items,
  calculatedItems,
  handleItemChange,
  duplicateItem,
  removeItem,
  addItem,
  totals,
  isSubscription = false,
  isReadOnly = false
}) => {

  const inputClasses = `w-full bg-transparent border border-transparent outline-none px-1 py-0.5 rounded transition-colors text-inherit font-inherit text-sm print:border-none print:hover:border-transparent print:p-0 ${isReadOnly ? 'pointer-events-none appearance-none' : 'hover:border-gray-200:border-gray-700 focus:border-[#0A3D91] focus:ring-1 focus:ring-[#0A3D91]'}`;
  
  const numInputClasses = `w-full bg-transparent border border-transparent outline-none px-1 py-0.5 rounded text-center transition-colors text-inherit font-inherit text-sm print:border-none print:hover:border-transparent print:p-0 ${isReadOnly ? 'pointer-events-none appearance-none' : 'hover:border-gray-200:border-gray-700 focus:border-[#0A3D91] focus:ring-1 focus:ring-[#0A3D91]'}`;
  
  const priceInputClasses = `w-full bg-transparent border border-transparent outline-none px-1 py-0.5 rounded text-right transition-colors text-inherit font-inherit text-sm print:border-none print:hover:border-transparent print:p-0 ${isReadOnly ? 'pointer-events-none appearance-none' : 'hover:border-gray-200:border-gray-700 focus:border-[#0A3D91] focus:ring-1 focus:ring-[#0A3D91]'}`;
  
  const dateInputClasses = `bg-transparent border border-transparent outline-none px-1 py-0.5 rounded transition-colors text-inherit font-inherit text-sm print:border-none print:hover:border-transparent print:p-0 print:appearance-none ${isReadOnly ? 'pointer-events-none appearance-none' : 'hover:border-gray-200:border-gray-700 focus:border-[#0A3D91] focus:ring-1 focus:ring-[#0A3D91]'}`;

  // Safe handler to prevent errors if not provided
  const onChange = (handler, ...args) => {
    if (!isReadOnly && handler) handler(...args);
  };

  return (
    <div className={`w-full max-w-[900px] bg-white p-12 mx-auto font-serif text-gray-900 print:text-black border border-gray-200 print:border-none print:p-0 ${isReadOnly ? 'shadow-none' : 'shadow-md mb-8'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-6">
          <div className="h-20 flex items-center justify-start shrink-0 mr-4">
            <img 
              src={settings?.logo || defaultLogo} 
              alt="Tech Turf Logo" 
              className="w-[90px] h-auto object-contain" 
            />
          </div>
          <div className="text-sm">
            <div className="text-2xl font-bold text-[#0A3D91] mb-1">Tech Turf</div>
            <div className="whitespace-pre-line leading-snug">{settings?.address}</div>
            <div>Phone: {settings?.phone}</div>
            <div>Email: {settings?.email}</div>
            {settings?.gstNumber && <div>GSTIN: {settings?.gstNumber}</div>}
          </div>
        </div>
        <div className="text-right">
          <h1 className="text-4xl font-bold italic text-[#0A3D91] mb-4">INVOICE</h1>
          <div className="text-sm grid grid-cols-[auto_auto] gap-x-2 gap-y-1 text-right justify-end items-center">
            <div className="text-gray-700 print:text-gray-700">Invoice No:</div>
            <div className="font-medium text-gray-900 print:text-black py-0.5">{invoiceData?.invoiceNumber}</div>
            <div className="text-gray-700 print:text-gray-700">Invoice Date:</div>
            <div><input type="date" readOnly={isReadOnly} value={invoiceData?.invoiceDate || ''} onChange={e => onChange(handleDataChange, 'invoiceDate', e.target.value)} className={`${dateInputClasses} w-32`} /></div>
            <div className="text-gray-700 print:text-gray-700">Date of Purchase:</div>
            <div><input type="date" readOnly={isReadOnly} value={invoiceData?.purchaseDate || ''} onChange={e => onChange(handleDataChange, 'purchaseDate', e.target.value)} className={`${dateInputClasses} w-32`} /></div>
            <div className="text-gray-700 print:text-gray-700">Due Date:</div>
            <div><input type="date" readOnly={isReadOnly} value={invoiceData?.dueDate || ''} onChange={e => onChange(handleDataChange, 'dueDate', e.target.value)} className={`${dateInputClasses} w-32`} /></div>
          </div>
        </div>
      </div>
      <div className="border-t-[3px] border-[#0A3D91] my-6"></div>
      <div className="flex justify-between mb-8">
        <div className="w-1/2 pr-8 text-sm space-y-2">
          <h3 className="italic font-bold text-[#0A3D91] text-sm mb-1 uppercase">Bill To</h3>
          <div className="italic font-bold text-[#0A3D91] text-lg mb-2">
            <input type="text" readOnly={isReadOnly} placeholder="Client / Company Name" value={invoiceData?.companyName || invoiceData?.customerName || ''} onChange={e => onChange(handleDataChange, 'companyName', e.target.value)} className={`${inputClasses} text-lg italic font-bold text-[#0A3D91] -ml-1`} />
          </div>
          <div className="flex items-center"><span className="w-16 shrink-0 text-gray-600 print:text-gray-600">Attn:</span> <input readOnly={isReadOnly} type="text" value={invoiceData?.contactPerson || ''} onChange={e => onChange(handleDataChange, 'contactPerson', e.target.value)} className={inputClasses} placeholder="Contact Person" /></div>
          <div className="flex items-start"><span className="w-16 shrink-0 text-gray-600 print:text-gray-600 pt-1">Address:</span> <textarea readOnly={isReadOnly} value={invoiceData?.address || ''} onChange={e => onChange(handleDataChange, 'address', e.target.value)} className={`${inputClasses} resize-none min-h-[3rem]`} placeholder="Address" /></div>
          <div className="flex items-center"><span className="w-16 shrink-0 text-gray-600 print:text-gray-600">Phone:</span> <input readOnly={isReadOnly} type="text" value={invoiceData?.phone || ''} onChange={e => onChange(handleDataChange, 'phone', e.target.value)} className={inputClasses} placeholder="Phone Number" /></div>
          <div className="flex items-center"><span className="w-16 shrink-0 text-gray-600 print:text-gray-600">Email:</span> <input readOnly={isReadOnly} type="email" value={invoiceData?.email || ''} onChange={e => onChange(handleDataChange, 'email', e.target.value)} className={inputClasses} placeholder="Email" /></div>
          <div className="flex items-center"><span className="w-16 shrink-0 text-gray-600 print:text-gray-600">GSTIN:</span> <input readOnly={isReadOnly} type="text" value={invoiceData?.gstNumber || ''} onChange={e => onChange(handleDataChange, 'gstNumber', e.target.value)} className={inputClasses} placeholder="GST Number" /></div>
        </div>
        <div className="w-1/2 pl-4 text-sm space-y-2">
          <h3 className="italic font-bold text-[#0A3D91] text-sm mb-3 uppercase">Order Details</h3>
          <div className="flex items-center"><span className="w-32 shrink-0 text-gray-600 print:text-gray-600">Mode of Order:</span> <input readOnly={isReadOnly} type="text" value={invoiceData?.orderMode || ''} onChange={e => onChange(handleDataChange, 'orderMode', e.target.value)} className={inputClasses} /></div>
          <div className="flex items-center"><span className="w-32 shrink-0 text-gray-600 print:text-gray-600">Mode of Payment:</span> <input readOnly={isReadOnly} type="text" value={invoiceData?.paymentMode || ''} onChange={e => onChange(handleDataChange, 'paymentMode', e.target.value)} className={inputClasses} /></div>
        </div>
      </div>
      <div className="mb-8">
        <table className="w-full text-sm">
          <thead className="bg-[#0A3D91] text-white italic">
            <tr>
              <th className="py-1 px-2 font-bold w-12 text-left">S.No</th>
              <th className="py-1 px-2 font-bold text-left">Description</th>
              <th className="py-1 px-2 font-bold w-16 text-center">Qty</th>
              <th className="py-1 px-2 font-bold w-28 text-right">Actual Price</th>
              <th className="py-1 px-2 font-bold w-24 text-right">Discount</th>
              <th className="py-1 px-2 font-bold w-24 text-right">Tax (%)</th>
              <th className="py-1 px-2 font-bold w-32 text-right">Subtotal</th>
              {!isReadOnly && <th className="w-12 print:hidden"></th>}
            </tr>
          </thead>
          <tbody>
            {items && items.map((item, index) => (
              <tr key={item.id || index} className="border-b border-gray-300 print:border-gray-300 group">
                <td className="py-2 px-2 text-left">{index + 1}</td>
                <td className="py-2 px-2"><input type="text" readOnly={isReadOnly} value={item.description || ''} onChange={(e) => onChange(handleItemChange, index, 'description', e.target.value)} placeholder="Item description" className={inputClasses}/></td>
                <td className="py-2 px-2"><input type="number" readOnly={isReadOnly} min="1" value={item.quantity || 0} onChange={(e) => onChange(handleItemChange, index, 'quantity', e.target.value)} className={numInputClasses}/></td>
                <td className="py-2 px-2 flex items-center justify-end"><span>₹</span><input readOnly={isReadOnly} type="number" min="0" step="0.01" value={item.unitPrice || 0} onChange={(e) => onChange(handleItemChange, index, 'unitPrice', e.target.value)} className={`${priceInputClasses} ml-1`}/></td>
                <td className="py-2 px-2"><div className="flex items-center justify-end"><span>₹</span><input readOnly={isReadOnly} type="number" min="0" step="0.01" value={item.discount || item.discountAmt || 0} onChange={(e) => onChange(handleItemChange, index, 'discount', e.target.value)} className={`${priceInputClasses} ml-1`}/></div></td>
                <td className="py-2 px-2"><div className="flex items-center justify-end"><input readOnly={isReadOnly} type="number" min="0" step="1" max="100" value={item.taxPercentage || item.tax || 0} onChange={(e) => onChange(handleItemChange, index, 'taxPercentage', e.target.value)} className={`${priceInputClasses} mr-1 w-12`}/><span>%</span></div></td>
                <td className="py-2 px-2 text-right">{formatINR(calculatedItems ? calculatedItems[index]?.rowTotal : (item.rowTotal || item.subtotal || 0))}</td>
                {!isReadOnly && (
                  <td className="py-2 opacity-0 group-hover:opacity-100 transition-opacity print:hidden text-center">
                    <button type="button" onClick={() => onChange(duplicateItem, index)} className="text-gray-400 hover:text-blue-500 mr-1"><LuCopy size={14}/></button>
                    <button type="button" onClick={() => onChange(removeItem, index)} disabled={items.length === 1} className="text-gray-400 hover:text-red-500 disabled:opacity-30"><LuTrash2 size={14}/></button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!isReadOnly && (
          <div className="mt-2 print:hidden"><button type="button" onClick={() => onChange(addItem)} className="flex items-center text-xs italic text-[#0A3D91] hover:underline"><LuPlus className="mr-1" size={12} /> Add Item</button></div>
        )}
      </div>
      <div className="flex justify-end mb-16 text-sm">
        <div className="w-80">
          <div className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-3">
            <div>Subtotal (before tax)</div>
            <div className="text-right">{formatINR(totals?.subtotal)}</div>
            <div>Discount</div>
            <div className="text-right">-{formatINR(totals?.discount)}</div>
            <div>Tax</div>
            <div className="text-right">{formatINR(totals?.tax)}</div>
          </div>
          <div className="flex justify-between items-center mt-3 bg-blue-50 print:bg-blue-50 p-2 font-bold italic text-[#0A3D91]">
            <div>TOTAL DUE</div>
            <div>{formatINR(totals?.grandTotal)}</div>
          </div>
        </div>
      </div>
      <div className="mb-16">
        <h4 className="italic font-bold text-[#0A3D91] mb-1">Note:</h4>
        <textarea readOnly={isReadOnly} value={invoiceData?.note || ''} onChange={e => onChange(handleDataChange, 'note', e.target.value)} className={`${inputClasses} resize-none min-h-[4rem]`}/>
      </div>
      
      {isSubscription && (
        <div className="mb-8 p-3 rounded-md" style={{ backgroundColor: '#FFF8E6', borderLeft: '4px solid #F59E0B' }}>
          <h4 className="font-bold text-[14px] text-[#333] mb-1">Late Payment Notice</h4>
          <p className="text-[13px] text-[#333]">
            A late payment fee of 2%–5% may be applied to overdue invoices in accordance with the company's Terms & Conditions.
          </p>
        </div>
      )}
      <div className="flex flex-col mb-12">
        <div className="w-64"><div className="border-b border-gray-400 print:border-gray-400 mb-1"></div><div className="text-xs text-gray-500 print:text-gray-500">Authorized Signature</div></div>
        <div className="w-48 mt-8"><div className="flex items-end"><span className="text-xs text-gray-500 print:text-gray-500 mr-2">Date:</span><div className="border-b border-gray-400 print:border-gray-400 flex-1"></div></div></div>
      </div>
      <div className="text-center italic font-bold text-[#0A3D91] mb-4">Thank you for your business!</div>
    </div>
  );
};

export default InvoiceDocument;
