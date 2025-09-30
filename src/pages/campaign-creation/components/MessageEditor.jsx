import React, { useState, useRef, useCallback, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const MessageEditor = ({ template, messageData, onMessageChange, className = '' }) => {
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState('en');
  const [localMessage, setLocalMessage] = useState('');
  const textareaRef = useRef(null);
  const updateTimeoutRef = useRef(null);

  // Initialize local message state only when template changes or messageData is initially set
  useEffect(() => {
    setLocalMessage(messageData?.message ?? template?.preview ?? '');
  }, [template?.id]); // Only re-initialize when template ID changes

  // Debounced update to parent component
  useEffect(() => {
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    updateTimeoutRef.current = setTimeout(() => {
      if (messageData?.message !== localMessage) {
        onMessageChange({
          ...messageData,
          message: localMessage
        });
      }
    }, 500); // Increased debounce time

    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, [localMessage]);

  const handleFieldChange = useCallback((field, value) => {
    onMessageChange({
      ...messageData,
      [field]: value
    });
  }, [messageData, onMessageChange]);

  const handleVoiceToggle = useCallback(() => {
    setIsVoiceRecording(prev => {
      const newState = !prev;
      if (newState) {
        setTimeout(() => {
          setIsVoiceRecording(false);
          setLocalMessage(prevMsg => prevMsg + ' (Voice input added)');
        }, 3000);
      }
      return newState;
    });
  }, []);

  const insertEmoji = useCallback((emoji) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentValue = textarea.value; // Get current value directly from DOM
      const newMessage = currentValue.substring(0, start) + emoji + currentValue.substring(end);
      
      setLocalMessage(newMessage);
      
      // Reset cursor position after state update
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + emoji.length;
        textarea.focus();
      }, 0);
    }
  }, []);

  const formatCurrency = useCallback((value) => {
    if (!value) return '';
    const numValue = parseFloat(value.replace(/[^\d.]/g, ''));
    if (isNaN(numValue)) return '';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numValue);
  }, []);

  const handleMessageChange = useCallback((e) => {
    setLocalMessage(e.target.value);
  }, []);

  const handleResetToTemplate = useCallback(() => {
    setLocalMessage(template?.preview || '');
  }, [template?.preview]);

  const commonEmojis = useCallback(() => 
    ['🎉', '🛍️', '💝', '🔥', '✨', '🎊', '🎁', '💫', '🌟', '🎈', '🪔', '🎂'],
    []
  );

  if (!template) {
    return (
      <div className={`bg-card rounded-lg border border-border p-8 text-center ${className}`}>
        <Icon name="MessageSquare" size={48} color="var(--color-muted-foreground)" className="mx-auto mb-4" />
        <h3 className="text-lg font-heading font-medium text-muted-foreground mb-2">
          Select a Template
        </h3>
        <p className="text-sm text-muted-foreground font-caption">
          Choose a template from the left to start creating your campaign message
        </p>
      </div>
    );
  }

  // Memoize template fields to prevent unnecessary re-renders
  const templateFields = useCallback(() => {
    const fields = [];
    
    if (template.fields?.includes('productName')) {
      fields.push(
        <Input
          key="productName"
          label="Product Name"
          type="text"
          placeholder="e.g., Designer Saree"
          value={messageData?.productName || ''}
          onChange={(e) => handleFieldChange('productName', e.target.value)}
        />
      );
    }

    if (template.fields?.includes('price')) {
      fields.push(
        <Input
          key="price"
          label="Price (₹)"
          type="text"
          placeholder="e.g., 999"
          value={messageData?.price || ''}
          onChange={(e) => {
            const formatted = formatCurrency(e.target.value);
            handleFieldChange('price', formatted);
          }}
          description="Price will be formatted in Indian currency"
        />
      );
    }

    if (template.fields?.includes('discount')) {
      fields.push(
        <Input
          key="discount"
          label="Discount (%)"
          type="number"
          placeholder="e.g., 20"
          value={messageData?.discount || ''}
          onChange={(e) => handleFieldChange('discount', e.target.value)}
          min="0"
          max="100"
        />
      );
    }

    if (template.fields?.includes('customerName')) {
      fields.push(
        <Input
          key="customerName"
          label="Customer Name"
          type="text"
          placeholder="e.g., Priya"
          value={messageData?.customerName || ''}
          onChange={(e) => handleFieldChange('customerName', e.target.value)}
        />
      );
    }

    if (template.fields?.includes('festivalName')) {
      fields.push(
        <Input
          key="festivalName"
          label="Festival Name"
          type="text"
          placeholder="e.g., Diwali"
          value={messageData?.festivalName || ''}
          onChange={(e) => handleFieldChange('festivalName', e.target.value)}
        />
      );
    }

    if (template.fields?.includes('validTill')) {
      fields.push(
        <Input
          key="validTill"
          label="Valid Till"
          type="date"
          value={messageData?.validTill || ''}
          onChange={(e) => handleFieldChange('validTill', e.target.value)}
        />
      );
    }

    return fields;
  }, [template.fields, messageData, handleFieldChange, formatCurrency]);

  return (
    <div className={`bg-card rounded-lg border border-border p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-heading font-semibold text-foreground">Message Editor</h3>
        <div className="flex items-center space-x-2">
          <select
            value={voiceLanguage}
            onChange={(e) => setVoiceLanguage(e.target.value)}
            className="text-sm border border-border rounded px-2 py-1 bg-background text-foreground"
          >
            <option value="hi">हिंदी</option>
            <option value="te">తెలుగు</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
      <div className="space-y-4">
        {/* Template Fields */}
        {templateFields()}

        {/* Message Text Area */}
        <div>
          <label className="block text-sm font-body font-medium text-foreground mb-2">
            Message Content
          </label>
          
          {/* Emoji Bar */}
          <div className="flex flex-wrap gap-2 mb-3 p-2 bg-muted/30 rounded-lg">
            {commonEmojis().map((emoji, index) => (
              <button
                key={index}
                type="button"
                onClick={() => insertEmoji(emoji)}
                className="text-lg hover:bg-muted rounded p-1 transition-colors duration-200"
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="relative">
            <textarea
              ref={textareaRef}
              value={localMessage}
              onChange={handleMessageChange}
              placeholder="Type your message here..."
              rows={6}
              maxLength={1000}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none font-body"
            />
            
            {/* Voice Input Button */}
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                isVoiceRecording 
                  ? 'bg-error text-error-foreground pulse-voice' 
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
            >
              <Icon 
                name={isVoiceRecording ? "MicOff" : "Mic"} 
                size={18} 
                color="currentColor" 
                strokeWidth={2}
              />
            </button>
          </div>
          
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-muted-foreground font-caption">
              {localMessage.length}/1000 characters
            </p>
            {isVoiceRecording && (
              <p className="text-xs text-error font-caption animate-pulse">
                Recording... Speak in {voiceLanguage === 'hi' ? 'Hindi' : voiceLanguage === 'te' ? 'Telugu' : 'English'}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            iconName="RotateCcw"
            iconPosition="left"
            onClick={handleResetToTemplate}
            className="flex-1"
          >
            Reset to Template
          </Button>
          <Button
            variant="secondary"
            iconName="Save"
            iconPosition="left"
            className="flex-1"
          >
            Save Draft
          </Button>
        </div>
      </div>
    </div>
  );
};

// Custom comparison function for React.memo
const arePropsEqual = (prevProps, nextProps) => {
  return (
    prevProps.template?.id === nextProps.template?.id &&
    prevProps.className === nextProps.className &&
    prevProps.messageData?.message === nextProps.messageData?.message &&
    // Add other specific prop comparisons as needed
    JSON.stringify(prevProps.messageData) === JSON.stringify(nextProps.messageData)
  );
};

export default React.memo(MessageEditor, arePropsEqual);