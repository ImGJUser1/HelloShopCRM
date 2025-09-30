import React, { useRef } from 'react';
import Button from '../../components/ui/Button';
// Import jsPDF for PDF generation and html-to-image if needed
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const InvoicePreview = ({
  businessProfile,
  customer,
  items,
  billDate,
  billNumber,
  total,
  notes,
  uploadedFileUrl,
  onSendWhatsApp,
  onShareTelegram,
  onShareSMS,
  onCopyText
}) => {
  const previewRef = useRef();

  // Generate PDF of the invoice section for sharing/download
  const handleGeneratePDF = async () => {
    const input = previewRef.current;
    if (!input) return;
    const canvas = await html2canvas(input);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF();
    const imgProps= pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Invoice-${billNumber || ''}.pdf`);
  };

  // Copy invoice as plain text
  const handleCopyText = () => {
    let text = `${businessProfile.name}\n${businessProfile.address}\nGSTIN: ${businessProfile.gstin}\nContact: ${businessProfile.phone}, ${businessProfile.email}\n\n`;
    text += `Bill for ${customer.name}\nDate: ${billDate}\nBill No: ${billNumber}\n\n`;
    items.forEach((item, idx) => {
      text += `${idx+1}. ${item.name} — Qty: ${item.qty} @ ₹${item.price.toFixed(2)} = ₹${(item.price*item.qty).toFixed(2)}\n`;
    });
    text += `\nTotal: ₹${total.toFixed(2)}\n`;
    if (notes) text += `Notes: ${notes}\n`;
    navigator.clipboard.writeText(text);
    if (onCopyText) onCopyText();
  };

  return (
    <div>
      {/* Invoice Preview Section */}
      <div 
        ref={previewRef}
        className="bg-white p-6 rounded shadow max-w-2xl mx-auto mb-4 border"
      >
        {/* Business Profile */}
        <div className="flex justify-between items-center mb-4">
          {businessProfile.logo &&
            <img src={businessProfile.logo} alt="Logo" style={{height: 50}} />
          }
          <div>
            <div className="font-bold text-xl">{businessProfile.name}</div>
            <div>{businessProfile.address}</div>
            <div>GSTIN: {businessProfile.gstin}</div>
            <div>Contact: {businessProfile.phone}</div>
            <div>Email: {businessProfile.email}</div>
          </div>
        </div>

        {/* Bill To and Meta */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <b>Bill To:</b> {customer.name}<br/>
            Phone: {customer.phone}
          </div>
          <div>
            <b>Date:</b> {billDate}<br/>
            <b>Bill No.:</b> {billNumber}
          </div>
        </div>

        {/* Item Table */}
        <table className="w-full border mb-4">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">#</th>
              <th className="border px-2 py-1">Item</th>
              <th className="border px-2 py-1">Qty</th>
              <th className="border px-2 py-1">Unit Price</th>
              <th className="border px-2 py-1">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx}>
                <td className="border px-2 py-1 text-center">{idx+1}</td>
                <td className="border px-2 py-1">{item.name}</td>
                <td className="border px-2 py-1 text-center">{item.qty}</td>
                <td className="border px-2 py-1 text-right">₹{item.price.toFixed(2)}</td>
                <td className="border px-2 py-1 text-right">₹{(item.price*item.qty).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Subtotal/Total */}
        <div className="flex justify-end font-semibold text-lg mb-2">
          <span>Total: ₹{total.toFixed(2)}</span>
        </div>

        {/* Notes */}
        {notes &&
          <div className="mt-3 text-sm">
            <b>Notes:</b> {notes}
          </div>
        }

        {/* Uploaded Attachment */}
        {uploadedFileUrl &&
          <div className="mt-3">
            <b>Attachment:</b><br/>
            {uploadedFileUrl.endsWith('.pdf') ?
              <a href={uploadedFileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View PDF</a>
              :
              <img src={uploadedFileUrl} alt="Attachment" className="max-w-xs max-h-40 border rounded" />
            }
          </div>
        }
      </div>

      {/* Share Buttons Section */}
      <div className="flex flex-wrap gap-3 justify-center mt-3">
        <Button variant="success" onClick={onSendWhatsApp}>
          Send via WhatsApp
        </Button>
        <Button variant="secondary" onClick={handleGeneratePDF}>
          Download as PDF
        </Button>
        <Button variant="primary" onClick={onShareTelegram}>
          Share via Telegram
        </Button>
        <Button variant="tertiary" onClick={onShareSMS}>
          Share via SMS
        </Button>
        <Button variant="secondary" onClick={handleCopyText}>
          Copy as Text
        </Button>
      </div>
    </div>
  );
};

export default InvoicePreview;
