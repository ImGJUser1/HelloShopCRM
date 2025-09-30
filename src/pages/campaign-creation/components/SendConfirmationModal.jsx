import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SendConfirmationModal = ({ 
  isOpen, 
  onClose, 
  campaignData, 
  onConfirm, 
  className = '' 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('confirm');

  const handleConfirm = async () => {
    setIsLoading(true);
    setCurrentStep('sending');
    
    // Simulate sending progress
    for (let i = 0; i <= 100; i += 10) {
      setProgress(i);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    setCurrentStep('complete');
    setTimeout(() => {
      onConfirm();
      setIsLoading(false);
      setProgress(0);
      setCurrentStep('confirm');
    }, 2000);
  };

  const getRecipientCount = () => {
    return campaignData?.recipientCount || 0;
  };

  const getEstimatedCost = () => {
    return (getRecipientCount() * 0.25)?.toFixed(2);
  };

  const getDeliveryTime = () => {
    const count = getRecipientCount();
    if (count <= 50) return '2-5 minutes';
    if (count <= 200) return '5-15 minutes';
    return '15-30 minutes';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`bg-card rounded-lg border border-border shadow-floating max-w-md w-full max-h-[90vh] overflow-y-auto ${className}`}>
        
        {/* Confirmation Step */}
        {currentStep === 'confirm' && (
          <>
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Icon name="Send" size={24} color="var(--color-primary)" strokeWidth={2} />
                </div>
                <div>
                  <h3 className="text-lg font-heading font-semibold text-foreground">
                    Confirm Campaign
                  </h3>
                  <p className="text-sm text-muted-foreground font-caption">
                    Review details before sending
                  </p>
                </div>
              </div>

              {/* Campaign Summary */}
              <div className="space-y-4 mb-6">
                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-body font-medium text-foreground mb-2">Campaign Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground font-caption">Template:</span>
                      <span className="font-body text-foreground">{campaignData?.template?.name || 'Custom'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground font-caption">Recipients:</span>
                      <span className="font-body text-foreground">{getRecipientCount()} customers</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground font-caption">Delivery Time:</span>
                      <span className="font-body text-foreground">{getDeliveryTime()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground font-caption">Cost:</span>
                      <span className="font-body text-primary font-medium">₹{getEstimatedCost()}</span>
                    </div>
                  </div>
                </div>

                {/* Message Preview */}
                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-body font-medium text-foreground mb-2">Message Preview</h4>
                  <div className="bg-primary text-primary-foreground rounded-lg rounded-br-sm p-3 text-sm font-body leading-relaxed max-h-32 overflow-y-auto">
                    {campaignData?.message || 'Your campaign message will appear here...'}
                  </div>
                </div>

                {/* Recipient Segments */}
                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-body font-medium text-foreground mb-2">Target Audience</h4>
                  <div className="flex flex-wrap gap-2">
                    {campaignData?.segments?.map((segment, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full font-caption"
                      >
                        {segment}
                      </span>
                    )) || (
                      <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full font-caption">
                        All Customers
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-warning/10 border border-warning/20 rounded-lg p-3 mb-6">
                <div className="flex items-start space-x-2">
                  <Icon name="AlertTriangle" size={16} color="var(--color-warning)" className="mt-0.5" />
                  <div>
                    <p className="text-sm font-body font-medium text-warning">
                      Important Notice
                    </p>
                    <p className="text-xs text-muted-foreground font-caption mt-1">
                      Once sent, this campaign cannot be stopped or modified. Please review all details carefully.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 p-6 pt-0">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                onClick={handleConfirm}
                iconName="Send"
                iconPosition="left"
                loading={isLoading}
                className="flex-1"
              >
                Send Campaign
              </Button>
            </div>
          </>
        )}

        {/* Sending Step */}
        {currentStep === 'sending' && (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="Send" size={32} color="var(--color-primary)" strokeWidth={2} />
            </div>
            
            <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
              Sending Campaign
            </h3>
            <p className="text-sm text-muted-foreground font-caption mb-6">
              Please wait while we deliver your message to {getRecipientCount()} customers
            </p>

            {/* Progress Bar */}
            <div className="w-full bg-muted rounded-full h-2 mb-4">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground font-caption">Progress</span>
              <span className="font-body font-medium text-foreground">{progress}%</span>
            </div>

            {/* Status Messages */}
            <div className="mt-6 space-y-2">
              <div className={`flex items-center space-x-2 text-sm ${progress >= 30 ? 'text-success' : 'text-muted-foreground'}`}>
                <Icon name={progress >= 30 ? "CheckCircle" : "Clock"} size={16} color="currentColor" />
                <span className="font-caption">Validating recipients</span>
              </div>
              <div className={`flex items-center space-x-2 text-sm ${progress >= 60 ? 'text-success' : 'text-muted-foreground'}`}>
                <Icon name={progress >= 60 ? "CheckCircle" : "Clock"} size={16} color="currentColor" />
                <span className="font-caption">Processing messages</span>
              </div>
              <div className={`flex items-center space-x-2 text-sm ${progress >= 90 ? 'text-success' : 'text-muted-foreground'}`}>
                <Icon name={progress >= 90 ? "CheckCircle" : "Clock"} size={16} color="currentColor" />
                <span className="font-caption">Delivering to customers</span>
              </div>
            </div>
          </div>
        )}

        {/* Complete Step */}
        {currentStep === 'complete' && (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="CheckCircle" size={32} color="var(--color-success)" strokeWidth={2} />
            </div>
            
            <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
              Campaign Sent Successfully!
            </h3>
            <p className="text-sm text-muted-foreground font-caption mb-6">
              Your message has been delivered to {getRecipientCount()} customers
            </p>

            {/* Success Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-success/5 border border-success/20 rounded-lg p-3">
                <div className="text-lg font-heading font-bold text-success">
                  {getRecipientCount()}
                </div>
                <div className="text-xs text-muted-foreground font-caption">Messages Sent</div>
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                <div className="text-lg font-heading font-bold text-primary">
                  ₹{getEstimatedCost()}
                </div>
                <div className="text-xs text-muted-foreground font-caption">Total Cost</div>
              </div>
            </div>

            <p className="text-xs text-muted-foreground font-caption">
              You can track delivery status in the Analytics dashboard
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SendConfirmationModal;