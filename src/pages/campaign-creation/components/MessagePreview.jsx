import React from 'react';
import Icon from '../../../components/AppIcon';


const MessagePreview = ({ template, messageData, className = '' }) => {
  const generatePreviewMessage = () => {
    if (!template || !messageData?.message) {
      return template?.preview || "Your message will appear here...";
    }

    let message = messageData?.message;
    
    // Replace template variables
    if (messageData?.productName) {
      message = message?.replace(/\{productName\}/g, messageData?.productName);
    }
    if (messageData?.price) {
      message = message?.replace(/\{price\}/g, messageData?.price);
    }
    if (messageData?.discount) {
      message = message?.replace(/\{discount\}/g, messageData?.discount + '%');
    }
    if (messageData?.customerName) {
      message = message?.replace(/\{customerName\}/g, messageData?.customerName);
    }
    if (messageData?.festivalName) {
      message = message?.replace(/\{festivalName\}/g, messageData?.festivalName);
    }

    return message;
  };

  const getCurrentTime = () => {
    return new Date()?.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const previewMessage = generatePreviewMessage();

  return (
    <div className={`bg-card rounded-lg border border-border p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-heading font-semibold text-foreground">Message Preview</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
          <span className="text-xs text-muted-foreground font-caption">Live Preview</span>
        </div>
      </div>
      {/* WhatsApp-style Preview */}
      <div className="bg-gradient-to-b from-[#E3F2FD] to-[#F3E5F5] p-4 rounded-lg min-h-[400px] relative">
        {/* Header */}
        <div className="flex items-center space-x-3 mb-4 pb-3 border-b border-white/50">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <Icon name="Store" size={20} color="white" strokeWidth={2} />
          </div>
          <div className="flex-1">
            <h4 className="font-body font-medium text-gray-800">HelloShop</h4>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-success rounded-full" />
              <span className="text-xs text-gray-600 font-caption">Online</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Icon name="Phone" size={18} color="var(--color-muted-foreground)" />
            <Icon name="Video" size={18} color="var(--color-muted-foreground)" />
            <Icon name="MoreVertical" size={18} color="var(--color-muted-foreground)" />
          </div>
        </div>

        {/* Message Bubble */}
        <div className="flex justify-end mb-4">
          <div className="max-w-[85%] bg-primary text-primary-foreground rounded-lg rounded-br-sm p-3 shadow-card">
            <div className="whitespace-pre-wrap text-sm font-body leading-relaxed">
              {previewMessage}
            </div>
            <div className="flex items-center justify-end space-x-1 mt-2">
              <span className="text-xs opacity-70 font-caption">
                {getCurrentTime()}
              </span>
              <Icon name="Check" size={14} color="currentColor" strokeWidth={2} />
              <Icon name="Check" size={14} color="currentColor" strokeWidth={2} className="-ml-2" />
            </div>
          </div>
        </div>

        {/* Delivery Status */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-white/50">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <Icon name="Clock" size={14} color="var(--color-muted-foreground)" />
                <span className="text-muted-foreground font-caption">
                  Estimated delivery: 2-5 minutes
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Icon name="Zap" size={14} color="var(--color-success)" />
                <span className="text-success font-caption">Fast delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Preview Stats */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="bg-muted/30 rounded-lg p-3 text-center">
          <div className="text-lg font-heading font-bold text-foreground">
            {previewMessage?.length}
          </div>
          <div className="text-xs text-muted-foreground font-caption">Characters</div>
        </div>
        <div className="bg-muted/30 rounded-lg p-3 text-center">
          <div className="text-lg font-heading font-bold text-foreground">
            {previewMessage?.split('\n')?.length}
          </div>
          <div className="text-xs text-muted-foreground font-caption">Lines</div>
        </div>
      </div>
      {/* Preview Actions */}
      <div className="flex flex-col sm:flex-row gap-2 mt-4">
        <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 border border-border rounded-lg hover:bg-muted transition-colors duration-200">
          <Icon name="Smartphone" size={16} color="currentColor" />
          <span className="text-sm font-body">Mobile View</span>
        </button>
        <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 border border-border rounded-lg hover:bg-muted transition-colors duration-200">
          <Icon name="Monitor" size={16} color="currentColor" />
          <span className="text-sm font-body">Desktop View</span>
        </button>
      </div>
    </div>
  );
};

export default MessagePreview;