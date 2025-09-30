import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const AddCustomerModal = ({ isOpen, onClose, onAddCustomer }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    tags: [],
    address: '',
    creditEnabled: false,   // New field for enabling credit
    creditLimit: '',        // New field for credit limit
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tagOptions = [
    { value: 'vip', label: 'VIP' },
    { value: 'regular', label: 'Regular' },
    { value: 'new', label: 'New' },
    { value: 'wholesale', label: 'Wholesale' },
    { value: 'retail', label: 'Retail' },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors?.[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData?.name?.trim()) {
      newErrors.name = 'Customer name is required';
    }

    if (!formData?.phone?.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(formData?.phone?.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid Indian mobile number';
    }

    if (formData?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData?.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.creditEnabled) {
      const creditLimitNum = Number(formData.creditLimit);
      if (isNaN(creditLimitNum) || creditLimitNum < 0) {
        newErrors.creditLimit = 'Please enter a valid credit limit';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const newCustomer = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        tags: formData.tags,
        address: formData.address.trim(),
        creditEnabled: formData.creditEnabled,
        creditLimit: formData.creditEnabled ? Number(formData.creditLimit) : 0,
        creditLedger: [],  // Initialize empty credit ledger on creation
        totalSpent: 0,
        lastPurchase: new Date().toISOString(),
        purchaseHistory: [],
        isOnline: false,
        avatar: null,
        createdAt: new Date().toISOString(),
      };

      await onAddCustomer(newCustomer);

      // Reset form
      setFormData({
        name: '',
        phone: '',
        email: '',
        tags: [],
        address: '',
        creditEnabled: false,
        creditLimit: '',
      });

      onClose();
    } catch (error) {
      console.error('Error adding customer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        name: '',
        phone: '',
        email: '',
        tags: [],
        address: '',
        creditEnabled: false,
        creditLimit: '',
      });
      setErrors({});
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-999"
        onClick={handleClose}
      />
      {/* Modal */}
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-full lg:max-w-md z-1000">
        <div className="bg-card rounded-lg shadow-floating border border-border max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-lg font-heading font-semibold text-foreground">
              Add New Customer
            </h2>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg hover:bg-muted transition-colors duration-200 disabled:opacity-50"
            >
              <Icon name="X" size={20} color="var(--color-muted-foreground)" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
            {/* Customer Name */}
            <Input
              label="Customer Name"
              type="text"
              placeholder="Enter customer name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              error={errors.name}
              required
              disabled={isSubmitting}
            />

            {/* Phone Number */}
            <Input
              label="Phone Number"
              type="tel"
              placeholder="Enter mobile number"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              error={errors.phone}
              required
              disabled={isSubmitting}
            />

            {/* Email (Optional) */}
            <Input
              label="Email Address"
              type="email"
              placeholder="Enter email (optional)"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              error={errors.email}
              disabled={isSubmitting}
              description="Optional - for sending receipts and updates"
            />

            {/* Customer Tags */}
            <Select
              label="Customer Tags"
              options={tagOptions}
              value={formData.tags}
              onChange={(value) => handleInputChange('tags', value)}
              multiple
              searchable
              placeholder="Select customer tags"
              description="Choose tags to categorize this customer"
              disabled={isSubmitting}
            />

            {/* Address (Optional) */}
            <Input
              label="Address"
              type="text"
              placeholder="Enter address (optional)"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              disabled={isSubmitting}
              description="Optional - for delivery purposes"
            />

            {/* Credit Enable Toggle */}
            <label className="block mt-4 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.creditEnabled}
                onChange={(e) => handleInputChange('creditEnabled', e.target.checked)}
                disabled={isSubmitting}
                className="mr-2"
              />
              <span>Enable Credit for this Customer</span>
            </label>
            {formData.creditEnabled && (
              <Input
                label="Credit Limit (₹)"
                type="number"
                min="0"
                placeholder="Set credit limit"
                value={formData.creditLimit}
                onChange={(e) => handleInputChange('creditLimit', e.target.value)}
                error={errors.creditLimit}
                disabled={isSubmitting}
              />
            )}

            {/* Form Actions */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="default"
                fullWidth
                loading={isSubmitting}
                iconName="UserPlus"
                iconPosition="left"
              >
                Add Customer
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddCustomerModal;
