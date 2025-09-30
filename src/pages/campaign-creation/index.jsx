import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { useTranslation } from 'react-i18next';


// Import all components
import TemplateSelector from './components/TemplateSelector';
import MessageEditor from './components/MessageEditor';
import CustomerSegmentation from './components/CustomerSegmentation';
import MessagePreview from './components/MessagePreview';
import SchedulingOptions from './components/SchedulingOptions';
import SendConfirmationModal from './components/SendConfirmationModal';

const CampaignCreation = () => {
  const { t } = useTranslation(); 
  const navigate = useNavigate();
  const [currentLanguage, setCurrentLanguage] = useState('hi');
  
  // Campaign state
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [messageData, setMessageData] = useState({
    message: '',
    productName: '',
    price: '',
    discount: '',
    customerName: '',
    festivalName: '',
    validTill: ''
  });
  const [selectedSegments, setSelectedSegments] = useState([]);
  const [schedulingData, setSchedulingData] = useState({
    type: 'now',
    date: '',
    time: '',
    frequency: 'weekly',
    startDate: ''
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  // Load saved language preference
  useEffect(() => {
    const savedLanguage = localStorage.getItem('selectedLanguage') || 'en';
    setCurrentLanguage(savedLanguage);
  }, []);

  // Add handleSearchChange function
  const handleSearchChange = (query) => {
    // Handle search functionality if needed
    console.log('Search query:', query);
  };

  const steps = [
    { id: 1, name: 'Template', icon: 'Layout', completed: !!selectedTemplate },
    { id: 2, name: 'Message', icon: 'MessageSquare', completed: !!messageData?.message },
    { id: 3, name: 'Audience', icon: 'Users', completed: selectedSegments?.length > 0 },
    { id: 4, name: 'Schedule', icon: 'Clock', completed: !!schedulingData?.type },
    { id: 5, name: 'Review', icon: 'Eye', completed: false }
  ];

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setMessageData(prev => ({
      ...prev,
      message: template?.preview
    }));
    if (activeStep === 1) setActiveStep(2);
  };

  const handleMessageChange = (data) => {
    setMessageData(data);
    if (activeStep === 2 && data?.message) setActiveStep(3);
  };

  const handleSegmentChange = (segments) => {
    setSelectedSegments(segments);
    if (activeStep === 3 && segments?.length > 0) setActiveStep(4);
  };

  const handleSchedulingChange = (data) => {
    setSchedulingData(data);
    if (activeStep === 4) setActiveStep(5);
  };

  const handleSendCampaign = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmSend = () => {
    setShowConfirmModal(false);
    // Navigate to analytics or dashboard
    navigate('/analytics-dashboard');
  };

  const getRecipientCount = () => {
    if (selectedSegments?.includes('all')) return 247;
    
    const segmentCounts = {
      'vip': 23,
      'regular': 156,
      'new': 34,
      'inactive': 68,
      'birthday': 12,
      'saree-lovers': 89,
      'jewelry-buyers': 45,
      'festival-shoppers': 67,
      'bulk-buyers': 28
    };
    
    return selectedSegments?.reduce((total, segmentId) => {
      return total + (segmentCounts?.[segmentId] || 0);
    }, 0);
  };

  const canProceedToNext = () => {
    switch (activeStep) {
      case 1: return !!selectedTemplate;
      case 2: return !!messageData?.message;
      case 3: return selectedSegments?.length > 0;
      case 4: return !!schedulingData?.type;
      case 5: return true;
      default: return false;
    }
  };

  const nextStep = () => {
    if (canProceedToNext() && activeStep < 5) {
      setActiveStep(activeStep + 1);
    }
  };

  const prevStep = () => {
    if (activeStep > 1) {
      setActiveStep(activeStep - 1);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader searchEnabled={false} onSearchChange={handleSearchChange} />
      <main className="pt-14 pb-20 lg:pb-6 lg:pl-60">
        <div className="max-w-7xl mx-auto px-4 py-6">
          
          {/* Breadcrumb */}
          <NavigationBreadcrumb />
          
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h1 className="text-2xl lg:text-3xl font-heading font-bold text-foreground mb-2">
                {currentLanguage === 'en' ? 'Create Campaign' : 
                 currentLanguage === 'te'? 'ప్రచారం సృష్టించండి' : 'Create Campaign'}
              </h1>
              <p className="text-muted-foreground font-caption">
                {currentLanguage === 'en' ? 'Create personalized messages for your customers' :
                 currentLanguage === 'te'? 'మీ కస్టమర్లకు వ్యక్తిగత సందేశాలు సృష్టించండి' : 'Create personalized messages for your customers'}
              </p>
            </div>
            
            <div className="flex items-center space-x-3 mt-4 lg:mt-0">
              <Button
                variant="outline"
                iconName="Save"
                iconPosition="left"
                onClick={() => console.log('Save draft')}
              >
                Save Draft
              </Button>
              <Button
                variant="outline"
                iconName="ArrowLeft"
                iconPosition="left"
                onClick={() => navigate('/customer-management')}
              >
                Back
              </Button>
            </div>
          </div>

          {/* Progress Steps - Mobile */}
          <div className="lg:hidden mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-body font-medium text-foreground">
                Step {activeStep} of {steps?.length}
              </span>
              <span className="text-sm text-muted-foreground font-caption">
                {Math.round((activeStep / steps?.length) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(activeStep / steps?.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-center mt-4">
              <div className="bg-card border border-border rounded-lg px-4 py-2">
                <div className="flex items-center space-x-2">
                  <Icon 
                    name={steps?.[activeStep - 1]?.icon} 
                    size={16} 
                    color="var(--color-primary)" 
                  />
                  <span className="text-sm font-body font-medium text-foreground">
                    {steps?.[activeStep - 1]?.name}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Steps - Desktop */}
          <div className="hidden lg:flex items-center justify-center mb-8">
            <div className="flex items-center space-x-4">
              {steps?.map((step, index) => (
                <React.Fragment key={step?.id}>
                  <div
                    className={`flex items-center space-x-3 px-4 py-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      activeStep === step?.id
                        ? 'bg-primary text-primary-foreground'
                        : step?.completed
                        ? 'bg-success/10 text-success border border-success/20' :'bg-muted text-muted-foreground'
                    }`}
                    onClick={() => setActiveStep(step?.id)}
                  >
                    <Icon 
                      name={step?.completed ? 'CheckCircle' : step?.icon} 
                      size={18} 
                      color="currentColor" 
                      strokeWidth={2}
                    />
                    <span className="font-body font-medium">{step?.name}</span>
                  </div>
                  {index < steps?.length - 1 && (
                    <Icon 
                      name="ChevronRight" 
                      size={16} 
                      color="var(--color-muted-foreground)" 
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column - Steps */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Step 1: Template Selection */}
              {activeStep === 1 && (
                <TemplateSelector
                  selectedTemplate={selectedTemplate}
                  onTemplateSelect={handleTemplateSelect}
                />
              )}

              {/* Step 2: Message Editor */}
              {activeStep === 2 && (
                <MessageEditor
                  template={selectedTemplate}
                  messageData={messageData}
                  onMessageChange={handleMessageChange}
                />
              )}

              {/* Step 3: Customer Segmentation */}
              {activeStep === 3 && (
                <CustomerSegmentation
                  selectedSegments={selectedSegments}
                  onSegmentChange={handleSegmentChange}
                />
              )}

              {/* Step 4: Scheduling */}
              {activeStep === 4 && (
                <SchedulingOptions
                  schedulingData={schedulingData}
                  onSchedulingChange={handleSchedulingChange}
                />
              )}

              {/* Step 5: Review */}
              {activeStep === 5 && (
                <div className="bg-card rounded-lg border border-border p-6">
                  <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
                    Campaign Review
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-muted/30 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <Icon name="Layout" size={16} color="var(--color-primary)" />
                          <span className="text-sm font-body font-medium text-foreground">Template</span>
                        </div>
                        <p className="text-sm text-muted-foreground font-caption">
                          {selectedTemplate?.name || 'Custom Template'}
                        </p>
                      </div>
                      
                      <div className="bg-muted/30 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <Icon name="Users" size={16} color="var(--color-success)" />
                          <span className="text-sm font-body font-medium text-foreground">Recipients</span>
                        </div>
                        <p className="text-sm text-muted-foreground font-caption">
                          {getRecipientCount()} customers
                        </p>
                      </div>
                      
                      <div className="bg-muted/30 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <Icon name="Clock" size={16} color="var(--color-accent)" />
                          <span className="text-sm font-body font-medium text-foreground">Schedule</span>
                        </div>
                        <p className="text-sm text-muted-foreground font-caption">
                          {schedulingData?.type === 'now' ? 'Send Immediately' : 
                           schedulingData?.type === 'later' ? 'Scheduled' : 'Recurring'}
                        </p>
                      </div>
                      
                      <div className="bg-muted/30 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <Icon name="IndianRupee" size={16} color="var(--color-warning)" />
                          <span className="text-sm font-body font-medium text-foreground">Cost</span>
                        </div>
                        <p className="text-sm text-muted-foreground font-caption">
                          ₹{(getRecipientCount() * 0.25)?.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Final Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                      <Button
                        variant="outline"
                        iconName="Edit"
                        iconPosition="left"
                        onClick={() => setActiveStep(2)}
                        className="flex-1"
                      >
                        Edit Message
                      </Button>
                      <Button
                        variant="default"
                        iconName="Send"
                        iconPosition="left"
                        onClick={handleSendCampaign}
                        className="flex-1"
                        disabled={!canProceedToNext()}
                      >
                        Send Campaign
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  iconName="ChevronLeft"
                  iconPosition="left"
                  onClick={prevStep}
                  disabled={activeStep === 1}
                >
                  Previous
                </Button>
                
                {activeStep < 5 ? (
                  <Button
                    variant="default"
                    iconName="ChevronRight"
                    iconPosition="right"
                    onClick={nextStep}
                    disabled={!canProceedToNext()}
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    iconName="Send"
                    iconPosition="left"
                    onClick={handleSendCampaign}
                    disabled={!canProceedToNext()}
                  >
                    Send Campaign
                  </Button>
                )}
              </div>
            </div>

            {/* Right Column - Preview */}
            <div className="lg:col-span-4">
              <div className="sticky top-20">
                <MessagePreview
                  template={selectedTemplate}
                  messageData={messageData}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      {/* Send Confirmation Modal */}
      <SendConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        campaignData={{
          template: selectedTemplate,
          message: messageData?.message,
          segments: selectedSegments,
          recipientCount: getRecipientCount(),
          scheduling: schedulingData
        }}
        onConfirm={handleConfirmSend}
      />
      <BottomTabNavigation />
      <DashboardQuickActions />
    </div>
  );
};

export default CampaignCreation;