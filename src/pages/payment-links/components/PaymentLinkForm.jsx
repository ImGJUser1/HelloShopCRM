import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const PaymentLinkForm = ({ onCreate, customers = [], isLoading = false, paymentConfig = {} }) => {
  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    description: '',
    expiryMinutes: parseInt(paymentConfig.linkExpiration) || 5,
    paymentMethod: '', // Added payment method selection
  });
  const [errors, setErrors] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(formData.expiryMinutes * 60);

  // Prepare customer options for select
  const customerOptions = customers.map(customer => ({
    value: customer.id,
    label: `${customer.name} - ${customer.phone}`,
    description: customer.tags?.join(', ') || '',
  }));

  // Prepare payment method options based on paymentConfig
  const paymentMethodOptions = [];
  if (paymentConfig.razorpayKeyId) paymentMethodOptions.push({ value: 'razorpay', label: 'Razorpay' });
  if (paymentConfig.phonePeEnabled) paymentMethodOptions.push({ value: 'phonepe', label: 'PhonePe' });
  if (paymentConfig.googlePayEnabled) paymentMethodOptions.push({ value: 'googlepay', label: 'Google Pay' });
  if (paymentConfig.upiEnabled) paymentMethodOptions.push({ value: 'upi', label: 'UPI' });
  if (paymentConfig.bhimEnabled) paymentMethodOptions.push({ value: 'bhim', label: 'BHIM' });
  if (paymentConfig.paytmEnabled) paymentMethodOptions.push({ value: 'paytm', label: 'Paytm' });

  useEffect(() => {
    setTimeRemaining(formData.expiryMinutes * 60);
  }, [formData.expiryMinutes]);

  useEffect(() => {
    if (timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(t => (t > 0 ? t - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.customerId) newErrors.customerId = 'Please select a customer';
    if (!formData.amount || parseFloat(formData.amount) <= 0) newErrors.amount = 'Please enter a valid amount';
    if (!formData.description.trim()) newErrors.description = 'Please enter item description';
    if (!formData.paymentMethod) newErrors.paymentMethod = 'Please select a payment method';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const customer = customers.find(c => c.id === formData.customerId);
    onCreate({
      ...formData,
      amount: parseFloat(formData.amount),
      expiresAt: new Date(Date.now() + formData.expiryMinutes * 60 * 1000),
      customer,
    });

    setFormData({
      customerId: '',
      amount: '',
      description: '',
      expiryMinutes: parseInt(paymentConfig.linkExpiration) || 5,
      paymentMethod: '',
    });
    setTimeRemaining(parseInt(paymentConfig.linkExpiration) * 60);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  return (
    <div className="bg-card rounded shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center">
            <Icon name="Link" size={20} color="var(--primary)" />
          </div>
          <div>
            <h2 className="text-lg font-heading font-semibold">Create Payment Link</h2>
            <p className="text-sm text-muted">Generate secure payment requests</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 px-3 py-2 bg-warning rounded">
          <Icon name="Clock" size={16} color="var(--warning)" />
          <span className="text-sm font-medium">{formatTime(timeRemaining)}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        <Select
          label="Select Customer"
          placeholder="Choose customer"
          options={customerOptions}
          value={formData.customerId}
          onChange={value => handleChange('customerId', value)}
          error={errors.customerId}
          required
          searchable
        />

        <Select
          label="Payment Method"
          placeholder="Select payment method"
          options={paymentMethodOptions}
          value={formData.paymentMethod}
          onChange={value => handleChange('paymentMethod', value)}
          error={errors.paymentMethod}
          required
          searchable
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Amount (₹)"
            type="number"
            placeholder="0.00"
            value={formData.amount}
            onChange={e => handleChange('amount', e.target.value)}
            error={errors.amount}
            required
          />

          <div className="flex items-end">
            <div className="flex-grow">
              <label className="block mb-1">Expiry Time (minutes)</label>
              <Input
                type="number"
                value={formData.expiryMinutes}
                onChange={e => handleChange('expiryMinutes', parseInt(e.target.value) || 5)}
                min={1}
                max={1440}
                className="w-20"
              />
            </div>
          </div>
        </div>

        <Input
          label="Item Description"
          placeholder="Enter description"
          value={formData.description}
          onChange={e => handleChange('description', e.target.value)}
          error={errors.description}
          required
        />

        <div className="mt-6 flex items-center justify-between border-t pt-4">
          <div className="flex items-center space-x-2 text-success">
            <Icon name="Shield" size={16} />
            <span>Secured by selected payment gateway</span>
          </div>

          <Button
            type="submit"
            variant="primary"
            iconName="Plus"
            loading={isLoading}
            iconPosition="left"
          >
            Create Payment Link
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PaymentLinkForm;
