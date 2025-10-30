import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { evaluate } from 'mathjs';
import Tesseract from 'tesseract.js';

import GlobalHeader from '../../components/ui/GlobalHeader';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';

const QuotationCreation = () => {
  const navigate = useNavigate();

  const [businessProfile, setBusinessProfile] = useState({});
  const [useNewCustomer, setUseNewCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', language: 'en' });
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ name: '', qty: 1, priceExpr: '0' }]);
  const [date, setDate] = useState('2025-09-05');
  const [isBill, setIsBill] = useState(false);
  const [isPO, setIsPO] = useState(false);
  const [includePaymentLink, setIncludePaymentLink] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [notes, setNotes] = useState('');
  const [htmlPreview, setHtmlPreview] = useState('');
  const [paymentLink, setPaymentLink] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [customText, setCustomText] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);

  useEffect(() => {
    axios.get('/api/settings')
      .then(res => setBusinessProfile(res.data.businessProfile || {}))
      .catch(() => setBusinessProfile({}));
  }, []);

  const updateItem = (idx, field, value) => {
    const updated = [...items];
    if (field === 'qty') {
      updated[idx][field] = Number(value) || 0;
    } else {
      updated[idx][field] = value;
    }
    setItems(updated);
  };

  const addItem = () => setItems([...items, { name: '', qty: 1, priceExpr: '0' }]);

  const removeItem = (idx) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== idx));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      let type = null;
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type === 'application/pdf') type = 'pdf';
      if (type) {
        setUploadedFile(file);
        setFilePreviewUrl(URL.createObjectURL(file));
        setFileType(type);
        setError('');
        setCustomText('');
      } else {
        setError('Only images and PDFs are allowed.');
        setUploadedFile(null);
        setFilePreviewUrl(null);
        setFileType(null);
        setCustomText('');
      }
    } else {
      setUploadedFile(null);
      setFilePreviewUrl(null);
      setFileType(null);
      setCustomText('');
    }
  };

  const validateInputs = () => {
    if (useNewCustomer) {
      if (!newCustomer.name.trim() || !newCustomer.phone.trim()) {
        setError('New customer name and phone are required');
        return false;
      }
    } else {
      if (!customerId.trim()) {
        setError('Customer ID is required');
        return false;
      }
    }
    for (const item of items) {
      if (!item.name.trim()) {
        setError('All items must have a name');
        return false;
      }
      if (item.qty <= 0) {
        setError('Quantity must be at least 1');
        return false;
      }
      try {
        const price = evaluate(item.priceExpr);
        if (price < 0) {
          setError('Price cannot be negative');
          return false;
        }
      } catch {
        setError(`Invalid price expression: "${item.priceExpr}"`);
        return false;
      }
    }
    setError('');
    return true;
  };

  const totalPrice = items.reduce((sum, item) => {
    try {
      return sum + evaluate(item.priceExpr) * item.qty;
    } catch {
      return sum;
    }
  }, 0);

  const generateDocument = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    setError('');
    setHtmlPreview('');
    setPaymentLink('');

    try {
      const formData = new FormData();

      if (useNewCustomer) {
        formData.append('newCustomer', JSON.stringify(newCustomer));
      } else {
        formData.append('customerId', customerId.trim());
      }

      formData.append('date', date);
      formData.append('type', isBill ? 'bill' : 'quotation');
      formData.append('includePaymentLink', isBill && includePaymentLink ? 'true' : 'false');
      formData.append('notes', notes);

      const processedItems = items.map(({ name, qty, priceExpr }) => ({
        name,
        qty,
        price: evaluate(priceExpr),
      }));

      formData.append('items', JSON.stringify(processedItems));

      if (uploadedFile) formData.append('uploadedFile', uploadedFile);

      const response = await axios.post('/api/send-quotation', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setHtmlPreview(response.data.html || '');
      setPaymentLink(response.data.paymentLink || '');
      setError('');
    } catch (err) {
      if (err.response?.data?.errors) {
        setError(err.response.data.errors.map(e => e.msg).join('; '));
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Failed to generate document');
      }
    } finally {
      setLoading(false);
    }
  };

  const shareWhatsApp = () => {
    if (!paymentLink) return alert('No payment link available. Enable "Include Payment Link" for bills.');
    const message = `Your ${isBill ? 'bill' : 'quotation'} is here: ${paymentLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const cleanOcrText = (text, words) => {
    const highConfidenceWords = words.filter(word => word.confidence > 50).map(word => word.text);
    let cleaned = highConfidenceWords.join(' ');
    cleaned = cleaned.replace(/[^\w\s.,!?-]/g, '').replace(/\s+/g, ' ').trim();
    return cleaned.length > 0 ? cleaned : 'No reliable text extracted (low confidence or empty).';
  };

  const copyToClipboard = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        alert('Text copied!');
      }).catch(err => {
        console.error('Failed to copy using Clipboard API:', err);
        fallbackCopyTextToClipboard(text);
      });
    } else {
      fallbackCopyTextToClipboard(text);
    }
  };

  const fallbackCopyTextToClipboard = (text) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      alert('Text copied! (Fallback method)');
    } catch (err) {
      alert('Failed to copy text. Please copy manually.');
      console.error('Fallback copy failed:', err);
    }
    document.body.removeChild(textArea);
  };

  const handleCreatePO = () => {
    if (!validateInputs()) return;
    
    const processedItems = items.map(({ name, qty, priceExpr }) => ({
      name,
      qty,
      price: evaluate(priceExpr),
    }));
    
    // Navigate to PO creation page with prefilled data
    navigate('/po-creation', { 
      state: { 
        prefill: { 
          items: processedItems, 
          customer: useNewCustomer ? newCustomer : { id: customerId }, 
          date, 
          notes,
          customText,
          businessProfile
        } 
      } 
    });
  };

  // Handle document type selection - Auto redirect to PO creation
  useEffect(() => {
    if (isPO) {
      // Immediately redirect to PO creation page when PO is selected
      const processedItems = items.map(({ name, qty, priceExpr }) => {
        try {
          return {
            name: name || '',
            qty: qty || 1,
            price: evaluate(priceExpr) || 0,
          };
        } catch {
          return {
            name: name || '',
            qty: qty || 1,
            price: 0,
          };
        }
      });
      
      navigate('/po-creation', { 
        state: { 
          prefill: { 
            items: processedItems, 
            customer: useNewCustomer ? newCustomer : { id: customerId || '' }, 
            date, 
            notes,
            customText,
            businessProfile
          } 
        } 
      });
    }
  }, [isPO]);

  return (
    <div className="min-h-screen bg-background">
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .printable, .printable * {
              visibility: visible;
            }
            .printable {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
          }
        `}
      </style>
      <GlobalHeader />
      <NavigationBreadcrumb />
      <div className="pt-14 pb-20 lg:pl-60">
        <div className="max-w-4xl mx-auto p-4">
          <h1 className="text-3xl font-bold mb-6">
            {isPO ? 'Create Purchase Order' : isBill ? 'Create Bill' : 'Create Quotation'}
          </h1>

          <div className="mb-4 flex items-center gap-6">
            <label>
              <input
                type="radio"
                name="docType"
                value="quotation"
                checked={!isBill && !isPO}
                onChange={() => {
                  setIsBill(false);
                  setIsPO(false);
                  setIncludePaymentLink(false);
                  setHtmlPreview('');
                  setError('');
                }}
              />
              {' '}Quotation
            </label>
            <label>
              <input
                type="radio"
                name="docType"
                value="bill"
                checked={isBill}
                onChange={() => {
                  setIsBill(true);
                  setIsPO(false);
                  setHtmlPreview('');
                  setError('');
                }}
              />
              {' '}Bill
            </label>
            <label>
              <input
                type="radio"
                name="docType"
                value="po"
                checked={isPO}
                onChange={() => {
                  setIsBill(false);
                  setIsPO(true);
                  setIncludePaymentLink(false);
                  setHtmlPreview('');
                  setError('');
                }}
              />
              {' '}Purchase Order
            </label>
          </div>

          {!isPO && isBill && (
            <div className="mb-4">
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  checked={includePaymentLink}
                  onChange={() => setIncludePaymentLink(!includePaymentLink)}
                />
                <span className="ml-2">Include Payment Link</span>
              </label>
            </div>
          )}

          {!isPO && (
            <>
              <label className="inline-flex items-center mb-4">
            <input
              type="checkbox"
              checked={useNewCustomer}
              onChange={() => {
                setUseNewCustomer(!useNewCustomer);
                setError('');
                setHtmlPreview('');
                setPaymentLink('');
                setCustomerId('');
                setNewCustomer({ name: '', phone: '', language: 'en' });
              }}
              className="mr-2"
            />
            Send to New Customer
          </label>

          {useNewCustomer ? (
            <div className="mb-4">
              <Input
                placeholder="New Customer Name"
                value={newCustomer.name}
                onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                className="mb-2"
              />
              <Input
                placeholder="New Customer Phone"
                value={newCustomer.phone}
                onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })}
              />
            </div>
          ) : (
            <div className="mb-4">
              <Input
                placeholder="Customer ID or Phone"
                value={customerId}
                onChange={e => setCustomerId(e.target.value)}
              />
            </div>
          )}

          <div className="mb-4">
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>

          <div>
            <h2 className="font-semibold mb-2">Items</h2>
            {items.map((item, idx) => (
              <div key={idx} className="flex flex-wrap gap-2 mb-2 items-center">
                <Input
                  placeholder="Item Name"
                  value={item.name}
                  onChange={e => updateItem(idx, 'name', e.target.value)}
                />
                <Input
                  type="number"
                  min="1"
                  style={{ width: 100 }}
                  value={item.qty}
                  onChange={e => updateItem(idx, 'qty', e.target.value)}
                />
                <Input
                  placeholder="Price or formula"
                  value={item.priceExpr}
                  onChange={e => updateItem(idx, 'priceExpr', e.target.value)}
                  style={{ width: 150 }}
                />
                <div className="px-3 py-1 self-center">
                  ₹{(() => {
                    try {
                      return (evaluate(item.priceExpr) * item.qty).toFixed(2);
                    } catch {
                      return 'Err';
                    }
                  })()}
                </div>
                <Button className="bg-red-500 hover:bg-red-600 text-white" size="sm" onClick={() => removeItem(idx)}>
                  Remove
                </Button>
              </div>
            ))}
            <Button className="bg-green-500 hover:bg-green-600 text-white" onClick={addItem}>
              Add Item
            </Button>
          </div>

          <div className="border-t pt-2 font-semibold text-lg">
            Total: ₹{totalPrice.toFixed(2)}
          </div>

          <div className="mb-4">
            <label htmlFor="notes" className="block mb-1 font-medium">Additional notes (optional)</label>
            <textarea
              id="notes"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              className="w-full border rounded p-2"
              placeholder="Add any notes here"
            />
          </div>

          <div className="mb-4 flex items-center gap-2">
            <input
              id="fileUpload"
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="mb-2"
            />
            {filePreviewUrl && fileType === "image" && (
              <Button
                onClick={async () => {
                  setOcrLoading(true);
                  setCustomText('');
                  try {
                    const result = await Tesseract.recognize(
                      filePreviewUrl,
                      'eng',
                      { logger: m => {/*console.log(m)*/} }
                    );
                    const cleanedText = cleanOcrText(result.data.text, result.data.words);
                    setCustomText(cleanedText);
                  } catch (err) {
                    setCustomText('Failed to extract text from image. Please try a clearer image.');
                  }
                  setOcrLoading(false);
                }}
                disabled={ocrLoading}
                loading={ocrLoading}
                className="bg-green-500 hover:bg-green-600 text-white"
              >
                {ocrLoading ? "Fetching text..." : "Fetch Text from Image"}
              </Button>
            )}
          </div>

          {filePreviewUrl && (
            <div className="max-w-xs max-h-40 overflow-hidden border rounded">
              {fileType === 'image' ? (
                <img src={filePreviewUrl} alt="preview" className="w-full h-full object-contain" />
              ) : (
                <iframe src={filePreviewUrl} title="preview" className="w-full h-40" />
              )}
            </div>
          )}

          {error && <div className="text-red-600 mb-4 font-semibold">{error}</div>}

          <Button className="bg-green-500 hover:bg-green-600 text-white" loading={loading} onClick={generateDocument}>
            {isBill ? 'Generate Bill' : 'Generate Quotation'}
          </Button>
            </>
          )}

          {(items.length > 0 && (useNewCustomer ? newCustomer.name : customerId)) && (
            <div className="mt-6 p-6 bg-white rounded shadow max-w-2xl mx-auto printable">
              {/* Business Letterhead */}
              <div className="text-center mb-6">
                {businessProfile.logo && (
                  <img
                    src={businessProfile.logo}
                    alt="Logo"
                    className="h-16 w-16 mx-auto mb-2 rounded"
                  />
                )}
                <div className="text-xl font-bold">{businessProfile.name || 'Business Name'}</div>
                <div>{businessProfile.address || 'Business Address'}</div>
                <div>GSTIN: {businessProfile.gstin || 'N/A'}</div>
                <div>Contact: {businessProfile.phone || 'N/A'}</div>
                <div>Email: {businessProfile.email || 'N/A'}</div>
              </div>
              {/* Invoice Metadata */}
              <div className="flex justify-between mb-3">
                <div>
                  <b>Bill To:</b> {useNewCustomer ? newCustomer.name : customerId}
                </div>
                <div>
                  <b>Date:</b> {date}
                </div>
              </div>
              {/* Items Table */}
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
                  {items.map((item, idx) => {
                    let price = 0;
                    try {
                      price = evaluate(item.priceExpr);
                    } catch {}
                    return (
                      <tr key={idx}>
                        <td className="border px-2 py-1 text-center">{idx + 1}</td>
                        <td className="border px-2 py-1">{item.name}</td>
                        <td className="border px-2 py-1 text-center">{item.qty}</td>
                        <td className="border px-2 py-1 text-right">₹{price.toFixed(2)}</td>
                        <td className="border px-2 py-1 text-right">
                          ₹{(price * item.qty).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {/* Total */}
              <div className="flex justify-end font-semibold text-lg mb-2">
                <span>Total: ₹{totalPrice.toFixed(2)}</span>
              </div>
              {/* Notes */}
              {notes && (
                <div className="mt-2 text-sm">
                  <b>Notes:</b> {notes}
                </div>
              )}
              {/* Attachment */}
              {filePreviewUrl && (
                <div className="mt-3">
                  <b>Attachment:</b>
                  {fileType === "pdf" ? (
                    <a
                      href={filePreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline ml-2"
                    >
                      View PDF
                    </a>
                  ) : (
                    <img
                      src={filePreviewUrl}
                      className="max-w-xs max-h-40 border rounded mt-1"
                      alt="Attachment"
                    />
                  )}
                </div>
              )}
              {/* Custom Text Section */}
              {customText && (
                <div className="bg-yellow-50 border rounded p-3 mt-3">
                  <b>Custom Section (Extracted Text):</b>
                  <textarea
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    rows={5}
                    className="w-full border rounded p-2 mt-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Edit extracted text here"
                  />
                </div>
              )}
            </div>
          )}

          {(items.length > 0 && (useNewCustomer ? newCustomer.name : customerId)) && (
            <div className="mt-4 flex flex-wrap gap-3 justify-center">
              <Button
                className="bg-green-500 hover:bg-green-600 text-white"
                onClick={shareWhatsApp}
                disabled={!paymentLink}
                title={!paymentLink ? 'Enable "Include Payment Link" for bills to send' : ''}
              >
                Send
              </Button>
              <Button
                className="bg-green-500 hover:bg-green-600 text-white"
                onClick={() => {
                  window.print();
                }}
              >
                Download/Share as PDF
              </Button>
              <Button
                className="bg-green-500 hover:bg-green-600 text-white"
                onClick={() => {
                  let billText = `----- ${businessProfile.name || 'Business Name'} ----- \nDate: ${date}\nTo: ${useNewCustomer ? newCustomer.name : customerId}\n`;
                  items.forEach((item, idx) => {
                    let price = 0;
                    try { price = evaluate(item.priceExpr); } catch {}
                    billText += `${idx + 1}. ${item.name} x ${item.qty} @ ₹${price} = ₹${price * item.qty}\n`;
                  });
                  billText += `Total: ₹${totalPrice.toFixed(2)}\n${notes ? ("Notes: " + notes) : ""}${customText ? ("\nExtracted Text: " + customText) : ""}${paymentLink ? ("\nPayment Link: " + paymentLink) : ""}`;
                  copyToClipboard(billText);
                }}
              >
                Copy as Text
              </Button>
              <Button 
                className="bg-blue-500 hover:bg-blue-600 text-white" 
                onClick={handleCreatePO}
                disabled={loading || totalPrice === 0}
              >
                Create PO
              </Button>
            </div>
          )}
        </div>
      </div>
      <BottomTabNavigation />
      <DashboardQuickActions />
    </div>
  );
};

export default QuotationCreation;
