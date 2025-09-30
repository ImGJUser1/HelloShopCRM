import React, { useState, useEffect } from 'react';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import { usePouchDB } from "@hooks/usePouchdb";
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { Modal, Input, Button, Select } from '../../components/ui';

const InvoiceManagement = () => {
  const { t } = useTranslation();
  const db = usePouchDB('receipts');
  const [items, setItems] = useState([{ name: '', quantity: 0, price: 0, gstRate: 18 }]);
  const [invoices, setInvoices] = useState([]);
  const [qrCode, setQrCode] = useState('');
  const [totalAmountQr, setTotalAmountQr] = useState('');
  const [apiKey, setApiKey] = useState(localStorage.getItem('aiApiKey') || '');
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [credits, setCredits] = useState(100);
  const [paymentsReceived, setPaymentsReceived] = useState(2500);
  const [paymentsPending, setPaymentsPending] = useState(7500);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Moved useEffect for mock data and fetch to after all state declarations
  useEffect(() => {
    const initializeMockData = async () => {
      try {
        const docCount = await db.allDocs({ limit: 1 }).then((res) => res.total_rows);
        if (docCount === 0) {
          const mockInvoices = [
            {
              _id: `inv_${Date.now() - 86400000}`,
              items: [{ name: 'Laptop', quantity: 1, price: 50000, gstRate: 18 }],
              total: 59000,
              date: '2025-09-10T12:00:00Z',
              customerId: 'customer1',
              status: 'pending',
            },
            {
              _id: `inv_${Date.now() - 43200000}`,
              items: [{ name: 'Phone', quantity: 2, price: 15000, gstRate: 18 }],
              total: 35400,
              date: '2025-09-11T00:45:00Z',
              customerId: 'customer2',
              status: 'paid',
            },
            {
              _id: `inv_${Date.now()}`,
              items: [{ name: 'Tablet', quantity: 1, price: 20000, gstRate: 18 }],
              total: 23600,
              date: '2025-09-11T12:45:00Z',
              customerId: 'customer3',
              status: 'pending',
            },
          ];
          await db.bulkDocs(mockInvoices);
        }
        fetchInvoices();
      } catch (err) {
        console.error('Error initializing mock data:', err);
        setError(t('errorBoundary.unknownError'));
      }
    };
    initializeMockData();
  }, [db, t]);

  // Fetch invoices
  const fetchInvoices = async () => {
    try {
      const res = await db.allDocs({ include_docs: true });
      setInvoices(res.rows.map((row) => row.doc));
    } catch (err) {
      console.error('Error fetching invoices:', err);
      setError(t('errorBoundary.unknownError'));
    }
  };

  const calculateGST = (item) => {
    const subtotal = item.quantity * item.price;
    const gst = subtotal * (item.gstRate / 100);
    return { subtotal, gst, total: subtotal + gst };
  };

  const generateInvoice = async () => {
    try {
      const invoice = {
        _id: `inv_${Date.now()}`,
        items,
        total: items.reduce((sum, item) => sum + calculateGST(item).total, 0),
        date: new Date(),
        customerId: `customer${Math.floor(Math.random() * 1000)}`,
        status: 'pending',
      };
      await db.put(invoice);
      const qr = await QRCode.toDataURL(JSON.stringify(invoice));
      setQrCode(qr);
      fetchInvoices();
    } catch (err) {
      console.error('Error generating invoice:', err);
      setError(t('errorBoundary.unknownError'));
    }
  };

  const generateTotalAmountQr = async (amount) => {
    try {
      const upiData = `upi://pay?pa=merchant@upi&pn=HelloShop&am=${amount}&tn=Invoice Payment`;
      const qr = await QRCode.toDataURL(upiData);
      setTotalAmountQr(qr);
    } catch (err) {
      console.error('Error generating payment QR:', err);
      setError(t('errorBoundary.unknownError'));
    }
  };

  const sendViaWhatsApp = async (invoice) => {
    if (credits <= 0) {
      alert(t('insufficientCredits'));
      return;
    }
    try {
      const message = `Invoice for ${invoice.total} INR. Status: ${invoice.status}. Pay via: ${window.location.origin}/pay?inv=${invoice._id}`;
      const url = `https://api.whatsapp.com/send?phone=+91XXXXXXXXXX&text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
      setCredits(credits - 1);
    } catch (err) {
      console.error('Error sending via WhatsApp:', err);
      setError(t('errorBoundary.unknownError'));
    }
  };

  const sendViaEmail = async (invoice) => {
    if (credits <= 0) {
      alert(t('insufficientCredits'));
      return;
    }
    try {
      const subject = `Invoice #${invoice._id}`;
      const body = `Dear Customer,\n\nInvoice Total: ${invoice.total} INR\nStatus: ${invoice.status}\nPay via: ${window.location.origin}/pay?inv=${invoice._id}\n\nRegards,\nHelloShop`;
      const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(url, '_blank');
      setCredits(credits - 1);
    } catch (err) {
      console.error('Error sending via Email:', err);
      setError(t('errorBoundary.unknownError'));
    }
  };

const getAiSuggestion = async () => {
    if (!apiKey) {
      setAiSuggestion(t('aiKeyRequired'));
      return;
    }
    setIsLoading(true);  // <--- Set loading true
    try {
      const response = await fetch('https://api.openai.com/v1/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          prompt: `Suggest improvements for invoice totaling ${invoice.total} INR.`,
          max_tokens: 150,
        }),
      });
      if (!response.ok) throw new Error(`Error: ${response.status}`);
      const data = await response.json();
      setAiSuggestion(data.choices[0].text.trim() || t('aiNoSuggestion'));
    } catch (err) {
      setAiSuggestion(t('aiError', { error: err.message }));
    } finally {
      setIsLoading(false); // <--- Reset loading state
    }
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-4 bg-card rounded-lg shadow">
          <h2 className="text-xl font-semibold text-foreground">{t('errorBoundary.title')}</h2>
          <p className="text-muted-foreground">{t('errorBoundary.message')}</p>
          <p className="text-red-500">{error}</p>
          <Button className="mt-4" onClick={() => window.location.reload()}>
            {t('errorBoundary.back')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader searchEnabled={true} />
      <div className="pt-14 pb-16 lg:pb-6 lg:pl-60">
        <div className="p-4 space-y-6">
          <NavigationBreadcrumb />
          <h1 className="text-2xl font-heading font-semibold text-foreground">
            {t('invoiceManagement')}
          </h1>
          {items.map((item, index) => (
            <div key={index} className="flex mb-2 items-center gap-2">
              <Input
                placeholder={t('itemName')}
                value={item.name}
                onChange={(e) => {
                  items[index].name = e.target.value;
                  setItems([...items]);
                }}
              />
              <Input
                type="number"
                placeholder={t('quantity')}
                value={item.quantity}
                onChange={(e) => {
                  items[index].quantity = Number(e.target.value);
                  setItems([...items]);
                }}
              />
              <Input
                type="number"
                placeholder={t('price')}
                value={item.price}
                onChange={(e) => {
                  items[index].price = Number(e.target.value);
                  setItems([...items]);
                }}
              />
              <Select
                value={item.gstRate}
                onChange={(e) => {
                  items[index].gstRate = Number(e.target.value);
                  setItems([...items]);
                }}
              >
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </Select>
            </div>
          ))}
          <Button
            className="mt-4"
            onClick={() => setItems([...items, { name: '', quantity: 0, price: 0, gstRate: 18 }])}
          >
            {t('addItem')}
          </Button>
          <Button className="mt-4" onClick={generateInvoice}>
            {t('generateInvoice')}
          </Button>
          {qrCode && <img src={qrCode} alt={t('eInvoiceQR')} className="mt-4 max-w-xs" />}
          {totalAmountQr && (
            <div className="mt-4">
              <h3 className="font-semibold">{t('totalAmountQr')}</h3>
              <img src={totalAmountQr} alt={t('paymentQr')} className="mt-2 max-w-xs" />
            </div>
          )}
          <div className="mt-4">
            <h3 className="font-semibold">{t('paymentStatus')}</h3>
            <p>{t('credits')}: {credits}</p>
            <p>{t('received')}: ₹{paymentsReceived}</p>
            <p>{t('pending')}: ₹{paymentsPending}</p>
          </div>
          <div className="mt-4">
            {invoices.length > 0 && (
              <div>
                <h3 className="font-semibold">{t('recentInvoices')}</h3>
                {invoices.slice(-3).map((invoice) => (
                  <div key={invoice._id} className="p-2 bg-card rounded-lg mt-2 shadow">
                    <p>{t('invoice')}: {invoice._id}</p>
                    <p>{t('total')}: ₹{invoice.total}</p>
                    <p>{t('status')}: {t(invoice.status)}</p>
                    <div className="flex gap-2 mt-2">
                      <Button
                        onClick={() => sendViaWhatsApp(invoice)}
                        disabled={credits <= 0}
                      >
                        {t('sendWhatsApp')} ({credits} {t('creditsLeft')})
                      </Button>
                      <Button
                        onClick={() => sendViaEmail(invoice)}
                        disabled={credits <= 0}
                      >
                        {t('sendEmail')} ({credits} {t('creditsLeft')})
                      </Button>
                      <Button
                        onClick={() => generateTotalAmountQr(invoice.total)}
                      >
                        {t('generatePaymentQr')}
                      </Button>
                      <Button onClick={() => getAiSuggestion(invoice)} disabled={isLoading}>
                        {isLoading ? 'Loading...' : t('aiSuggestion')}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {aiSuggestion && (
              <div className="mt-4 p-4 bg-info rounded-lg shadow">
                <h3 className="font-semibold">{t('aiSuggestion')}</h3>
                <p>{aiSuggestion}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <BottomTabNavigation />
    </div>
  );
};

export default InvoiceManagement;
