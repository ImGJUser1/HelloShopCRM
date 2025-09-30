import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const PaymentConfigSection = ({ isExpanded, onToggle }) => {
  const [paymentConfig, setPaymentConfig] = useState({
    razorpayKeyId: "rzp_test_1234567890",
    razorpayKeySecret: "••••••••••••••••••••••••",
    webhookUrl: "https://api.helloshop.com/webhook/razorpay",
    phonePeEnabled: false,
    phonePeMerchantId: '',
    googlePayEnabled: false,
    googlePayMerchantId: '',
    upiEnabled: false,
    upiId: '',
    bhimEnabled: false,
    bhimId:'',
    paytmEnabled: false,
    paytmMerchantId: '',
    linkExpiration: "5",
    autoCapture: true,
    testMode: true
  });

  const [showSecrets, setShowSecrets] = useState(false);

  const expirationOptions = [
    { value: "5", label: "5 minutes" },
    { value: "15", label: "15 minutes" },
    { value: "30", label: "30 minutes" },
    { value: "60", label: "1 hour" },
    { value: "1440", label: "24 hours" }
  ];

  const handleInputChange = (field, value) => {
    setPaymentConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleToggleSwitch = (field) => {
    setPaymentConfig(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  // Save handlers
  const saveRazorpayConfig = () => {
    alert('Razorpay configuration saved');
  };
  const savePhonePeConfig = () => {
    alert('PhonePe configuration saved');
  };
  const saveGooglePayConfig = () => {
    alert('Google Pay configuration saved');
  };
  const saveUPIConfig = () => {
    alert('UPI configuration saved');
  };
  const saveBHIMConfig = () => {
    alert('BHIM configuration saved');
  };
  const savePaytmConfig = () => {
    alert('Paytm configuration saved');
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-card">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
            <Icon name="CreditCard" size={20} color="var(--color-accent)" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-heading font-semibold text-foreground">Payment Configuration</h3>
            <p className="text-sm text-muted-foreground">Configure supported payment gateways</p>
          </div>
        </div>
        <Icon 
          name={isExpanded ? "ChevronUp" : "ChevronDown"} 
          size={20} 
          color="var(--color-muted-foreground)" 
        />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-6 border-t border-border">

          {/* Razorpay Section */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">Razorpay</h4>
            <Input
              label="Key ID"
              type="text"
              value={paymentConfig.razorpayKeyId}
              onChange={e => handleInputChange('razorpayKeyId', e.target.value)}
              placeholder="Enter your Razorpay Key ID"
              description="Your public key from Razorpay dashboard"
              required
            />
            <div className="relative">
              <Input
                label="Key Secret"
                type={showSecrets ? "text" : "password"}
                value={paymentConfig.razorpayKeySecret}
                onChange={e => handleInputChange('razorpayKeySecret', e.target.value)}
                placeholder="Enter your Razorpay Key Secret"
                description="Keep this secret and secure"
                required
              />
              <button
                type="button"
                onClick={() => setShowSecrets(!showSecrets)}
                className="absolute right-3 top-8 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Icon name={showSecrets ? "EyeOff" : "Eye"} size={16} />
              </button>
            </div>
            <Input
              label="Webhook URL"
              type="url"
              value={paymentConfig.webhookUrl}
              onChange={e => handleInputChange('webhookUrl', e.target.value)}
              placeholder="https://your-domain.com/webhook/razorpay"
              description="URL to receive payment notifications"
            />
            <div className="pt-2">
              <Button
                variant="default"
                size="sm"
                iconName="Save"
                onClick={saveRazorpayConfig}
              >
                Save Razorpay Configuration
              </Button>
            </div>
          </div>

          {/* PhonePe Section */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-foreground">PhonePe</h4>
              <label className="inline-flex relative items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={paymentConfig.phonePeEnabled}
                  onChange={() => handleToggleSwitch('phonePeEnabled')}
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-primary peer-focus:ring-4 peer-focus:ring-primary/50 transition-colors" />
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${paymentConfig.phonePeEnabled ? 'translate-x-5' : ''}`} />
              </label>
            </div>
            {paymentConfig.phonePeEnabled && (
              <>
                <Input
                  label="Merchant ID"
                  type="text"
                  value={paymentConfig.phonePeMerchantId}
                  onChange={e => handleInputChange('phonePeMerchantId', e.target.value)}
                  placeholder="Enter PhonePe Merchant ID"
                />
                <div className="pt-2">
                  <Button
                    variant="default"
                    size="sm"
                    iconName="Save"
                    onClick={savePhonePeConfig}
                  >
                    Save PhonePe Configuration
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Google Pay Section */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-foreground">Google Pay</h4>
              <label className="inline-flex relative items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={paymentConfig.googlePayEnabled}
                  onChange={() => handleToggleSwitch('googlePayEnabled')}
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-primary peer-focus:ring-4 peer-focus:ring-primary/50 transition-colors" />
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${paymentConfig.googlePayEnabled ? 'translate-x-5' : ''}`} />
              </label>
            </div>
            {paymentConfig.googlePayEnabled && (
              <>
                <Input
                  label="Merchant ID"
                  type="text"
                  value={paymentConfig.googlePayMerchantId}
                  onChange={e => handleInputChange('googlePayMerchantId', e.target.value)}
                  placeholder="Enter Google Pay Merchant ID"
                />
                <div className="pt-2">
                  <Button
                    variant="default"
                    size="sm"
                    iconName="Save"
                    onClick={saveGooglePayConfig}
                  >
                    Save Google Pay Configuration
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* UPI Section */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-foreground">UPI</h4>
              <label className="inline-flex relative items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={paymentConfig.upiEnabled}
                  onChange={() => handleToggleSwitch('upiEnabled')}
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-primary peer-focus:ring-4 peer-focus:ring-primary/50 transition-colors" />
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${paymentConfig.upiEnabled ? 'translate-x-5' : ''}`} />
              </label>
            </div>
            {paymentConfig.upiEnabled && (
              <>
                <Input
                  label="UPI ID"
                  type="text"
                  value={paymentConfig.upiId}
                  onChange={e => handleInputChange('upiId', e.target.value)}
                  placeholder="Enter UPI ID"
                />
                <div className="pt-2">
                  <Button
                    variant="default"
                    size="sm"
                    iconName="Save"
                    onClick={saveUPIConfig}
                  >
                    Save UPI Configuration
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* BHIM Section -- FIXED: Only show save if enabled */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-foreground">BHIM</h4>
              <label className="inline-flex relative items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={paymentConfig.bhimEnabled}
                  onChange={() => handleToggleSwitch('bhimEnabled')}
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-primary peer-focus:ring-4 peer-focus:ring-primary/50 transition-colors" />
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${paymentConfig.bhimEnabled ? 'translate-x-5' : ''}`} />
              </label>
            </div>
            {paymentConfig.bhimEnabled && (
              <div className="pt-2">
                <Button
                  variant="default"
                  size="sm"
                  iconName="Save"
                  onClick={saveBHIMConfig}
                >
                  Save BHIM Configuration
                </Button>
              </div>
            )}
          </div>

          {/* Paytm Section */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-foreground">Paytm</h4>
              <label className="inline-flex relative items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={paymentConfig.paytmEnabled}
                  onChange={() => handleToggleSwitch('paytmEnabled')}
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-primary peer-focus:ring-4 peer-focus:ring-primary/50 transition-colors" />
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${paymentConfig.paytmEnabled ? 'translate-x-5' : ''}`} />
              </label>
            </div>
            {paymentConfig.paytmEnabled && (
              <>
                <Input
                  label="Merchant ID"
                  type="text"
                  value={paymentConfig.paytmMerchantId}
                  onChange={e => handleInputChange('paytmMerchantId', e.target.value)}
                  placeholder="Enter Paytm Merchant ID"
                />
                <div className="pt-2">
                  <Button
                    variant="default"
                    size="sm"
                    iconName="Save"
                    onClick={savePaytmConfig}
                  >
                    Save Paytm Configuration
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Payment Link Settings */}
          <div className="pt-6 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-4">Payment Link Settings</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Link Expiration Time"
                options={expirationOptions}
                value={paymentConfig.linkExpiration}
                onChange={(value) => handleInputChange('linkExpiration', value)}
                description="How long payment links remain valid"
              />
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-foreground">Auto Capture Payments</p>
                  <p className="text-xs text-muted-foreground">Automatically capture successful payments</p>
                </div>
                <button
                  onClick={() => handleInputChange('autoCapture', !paymentConfig.autoCapture)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    paymentConfig.autoCapture ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      paymentConfig.autoCapture ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Security Notice */}
          <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
            <div className="flex items-start space-x-3">
              <Icon name="Shield" size={16} color="var(--color-warning)" />
              <div>
                <p className="text-sm font-medium text-warning">Security Notice</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Never share your API keys publicly. Use environment variables in production.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentConfigSection;
