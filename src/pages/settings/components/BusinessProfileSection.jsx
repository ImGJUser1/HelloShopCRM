import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const BusinessProfileSection = ({ isExpanded, onToggle }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [businessData, setBusinessData] = useState({
    shopName: "Shree Krishna Sarees",
    address: "123, MG Road, Bangalore, Karnataka - 560001",
    gstNumber: "29ABCDE1234F1Z5",
    phone: "+91 98765 43210",
    email: "contact@shreekrishnasarees.com",
    businessHours: {
      weekdays: "9:00 AM - 8:00 PM",
      weekends: "10:00 AM - 9:00 PM"
    }
  });

  const handleInputChange = (field, value) => {
    setBusinessData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    setIsEditing(false);
    // Save business profile data
    console.log('Saving business profile:', businessData);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original data
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-card">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon name="Store" size={20} color="var(--color-primary)" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-heading font-semibold text-foreground">Business Profile</h3>
            <p className="text-sm text-muted-foreground">Shop details and contact information</p>
          </div>
        </div>
        <Icon 
          name={isExpanded ? "ChevronUp" : "ChevronDown"} 
          size={20} 
          color="var(--color-muted-foreground)" 
        />
      </button>
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-border">
          <div className="flex items-center justify-between pt-4">
            <h4 className="text-sm font-medium text-foreground">Shop Information</h4>
            {!isEditing ? (
              <Button
                variant="outline"
                size="sm"
                iconName="Edit"
                iconPosition="left"
                onClick={() => setIsEditing(true)}
              >
                Edit
              </Button>
            ) : (
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  iconName="Save"
                  iconPosition="left"
                  onClick={handleSave}
                >
                  Save
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Shop Name"
              type="text"
              value={businessData?.shopName}
              onChange={(e) => handleInputChange('shopName', e?.target?.value)}
              disabled={!isEditing}
              required
            />

            <Input
              label="Phone Number"
              type="tel"
              value={businessData?.phone}
              onChange={(e) => handleInputChange('phone', e?.target?.value)}
              disabled={!isEditing}
              required
            />

            <div className="md:col-span-2">
              <Input
                label="Business Address"
                type="text"
                value={businessData?.address}
                onChange={(e) => handleInputChange('address', e?.target?.value)}
                disabled={!isEditing}
                required
              />
            </div>

            <Input
              label="GST Number"
              type="text"
              value={businessData?.gstNumber}
              onChange={(e) => handleInputChange('gstNumber', e?.target?.value)}
              disabled={!isEditing}
              placeholder="Enter GST number"
            />

            <Input
              label="Email Address"
              type="email"
              value={businessData?.email}
              onChange={(e) => handleInputChange('email', e?.target?.value)}
              disabled={!isEditing}
              required
            />
          </div>

          <div className="pt-4 border-t border-border">
            <h5 className="text-sm font-medium text-foreground mb-3">Business Hours</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Weekdays (Mon-Fri)"
                type="text"
                value={businessData?.businessHours?.weekdays}
                onChange={(e) => handleInputChange('businessHours', {
                  ...businessData?.businessHours,
                  weekdays: e?.target?.value
                })}
                disabled={!isEditing}
                placeholder="e.g., 9:00 AM - 8:00 PM"
              />

              <Input
                label="Weekends (Sat-Sun)"
                type="text"
                value={businessData?.businessHours?.weekends}
                onChange={(e) => handleInputChange('businessHours', {
                  ...businessData?.businessHours,
                  weekends: e?.target?.value
                })}
                disabled={!isEditing}
                placeholder="e.g., 10:00 AM - 9:00 PM"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessProfileSection;