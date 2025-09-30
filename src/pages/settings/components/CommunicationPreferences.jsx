import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import { useTranslation } from 'react-i18next';
import i18n from '../../../i18n';

// Custom hook to detect language from device and optionally geo IP
const useDetectLanguage = () => {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const deviceLang = navigator.language?.substring(0, 2) || 'en';

    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        if (data?.languages) {
          const langCode = data.languages.split(',')[0].substring(0, 2);
          setLanguage(langCode || deviceLang);
        } else {
          setLanguage(deviceLang);
        }
      })
      .catch(() => setLanguage(deviceLang));
  }, []);

  return language;
};

const CommunicationPreferences = ({ isExpanded, onToggle }) => {
  const { t } = useTranslation();
  const detectedLanguage = useDetectLanguage();

  // Language options with translated language names
  const languageOptions = [
    { value: 'hi', label: t('Hindi') },
    { value: 'te', label: t('Telugu') },
    { value: 'ta', label: t('Tamil') },
    { value: 'ml', label: t('Malayalam') },
    { value: 'kn', label: t('Kannada') },
    { value: 'mr', label: t('Marathi') },
    { value: 'pa', label: t('Punjabi') },
    { value: 'bn', label: t('Bengali') },
    { value: 'or', label: t('Odisha') },
    { value: 'en', label: t('English') },
    { value: 'ur', label: t('Urdu') },
    { value: 'ar', label: t('Arabic') },
  ];

  // Preferences state with initial language from detection or fallback to 'en'
  const [preferences, setPreferences] = useState({
    paymentLinksEnabled: true,
    birthdayReminders: true,
    whatsappIntegration: false,
    language: detectedLanguage || i18n.language || 'en',
    messageDeliveryConfirmations: true,
    paymentAlerts: true,
    systemUpdates: false,
    marketingMessages: true,
  });
  const [savedPreferences, setSavedPreferences] = useState(preferences);
  const [isEditing, setIsEditing] = useState(false);

  // Sync i18next language when preferences.language changes
  useEffect(() => {
    if (!isEditing) {
      i18n.changeLanguage(preferences.language);
    }
  }, [preferences.language, isEditing]);

  // Handlers for toggles and language selector
  const handleToggle = (key) => {
    if (isEditing) {
      setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
    }
  };

  const handleLanguageChange = (value) => {
    if (isEditing) {
      setPreferences((prev) => ({ ...prev, language: value }));
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    setSavedPreferences(preferences);
    i18n.changeLanguage(preferences.language);
    console.log('Preferences saved:', preferences);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setPreferences(savedPreferences);
    i18n.changeLanguage(savedPreferences.language);
  };

  // Toggle Switch sub-component
  const ToggleSwitch = ({ enabled, onToggle, label, description, icon, color = 'primary' }) => (
    <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex items-center space-x-3">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            color === 'primary'
              ? 'bg-primary/10'
              : color === 'secondary'
              ? 'bg-secondary/10'
              : color === 'accent'
              ? 'bg-accent/10'
              : 'bg-muted'
          }`}
        >
          <Icon
            name={icon}
            size={16}
            color={
              color === 'primary'
                ? 'var(--color-primary)'
                : color === 'secondary'
                ? 'var(--color-secondary)'
                : color === 'accent'
                ? 'var(--color-accent)'
                : 'var(--color-muted-foreground)'
            }
          />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <button
        onClick={onToggle}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && isEditing) {
            e.preventDefault();
            onToggle();
          }
        }}
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        disabled={!isEditing}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
          enabled ? 'bg-primary' : 'bg-muted'
        } ${isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className={`bg-card rounded-lg border ${isEditing ? 'border-primary/50' : 'border-border'} shadow-card transition-all duration-200`}>
      <button
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
            <Icon name="MessageSquare" size={20} color="var(--color-secondary)" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-heading font-semibold text-foreground">
              {t('Communication Preferences')}
            </h3>
          </div>
        </div>
        <Icon
          name={isExpanded ? 'ChevronUp' : 'ChevronDown'}
          size={20}
          color="var(--color-muted-foreground)"
        />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-6 border-t border-border">
          {/* Edit Mode Indicator */}
          {isEditing && (
            <div className="text-sm text-primary font-medium bg-primary/5 p-2 rounded">
              {t('Editing communication preferences')}
            </div>
          )}

          {/* Edit Buttons */}
          <div className="flex items-center justify-end space-x-2">
            {!isEditing ? (
              <Button
                variant="outline"
                size="sm"
                iconName="Edit"
                iconPosition="left"
                onClick={() => setIsEditing(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsEditing(true);
                  }
                }}
              >
                Edit
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCancel();
                    }
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  iconName="Save"
                  iconPosition="left"
                  onClick={handleSave}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSave();
                    }
                  }}
                >
                  Save
                </Button>
              </>
            )}
          </div>

          {/* Language Selection */}
          <div className="pt-4">
            <Select
              label={t('Select Language')}
              options={languageOptions}
              value={preferences.language}
              onChange={handleLanguageChange}
              disabled={!isEditing}
            />
          </div>

          {/* Feature Controls */}
          <div className="pt-4 border-t border-border">
            <div className="text-sm font-medium text-foreground mb-4">
              {t('Communication Preferences Feature Controls')}
            </div>
            <div className="space-y-3">
              <ToggleSwitch
                enabled={preferences.paymentLinksEnabled}
                onToggle={() => handleToggle('paymentLinksEnabled')}
                label={t('Payment Links')}
                description={t('paymentLinksDescription')}
                icon="Link"
                color="primary"
              />
              <ToggleSwitch
                enabled={preferences.birthdayReminders}
                onToggle={() => handleToggle('birthdayReminders')}
                label={t('Birthday Reminders')}
                description={t('birthdayRemindersDescription')}
                icon="Gift"
                color="secondary"
              />
              <ToggleSwitch
                enabled={preferences.whatsappIntegration}
                onToggle={() => handleToggle('whatsappIntegration')}
                label={t('Whatsapp Integration')}
                description={t('whatsappIntegrationDescription')}
                icon="MessageCircle"
                color="accent"
              />
            </div>
          </div>

          {/* Notification Settings */}
          <div className="pt-4 border-t border-border">
            <div className="text-sm font-medium text-foreground mb-4">
              {t('Communication Preferences Notification Settings')}
            </div>
            <div className="space-y-3">
              <ToggleSwitch
                enabled={preferences.messageDeliveryConfirmations}
                onToggle={() => handleToggle('messageDeliveryConfirmations')}
                label={t('MessageDeliveryConfirmations')}
                description={t('messageDeliveryConfirmationsDescription')}
                icon="CheckCheck"
                color="primary"
              />
              <ToggleSwitch
                enabled={preferences.paymentAlerts}
                onToggle={() => handleToggle('paymentAlerts')}
                label={t('Payment Alerts')}
                description={t('paymentAlertsDescription')}
                icon="Bell"
                color="secondary"
              />
              <ToggleSwitch
                enabled={preferences.systemUpdates}
                onToggle={() => handleToggle('systemUpdates')}
                label={t('System Updates')}
                description={t('systemUpdatesDescription')}
                icon="Download"
                color="accent"
              />
              <ToggleSwitch
                enabled={preferences.marketingMessages}
                onToggle={() => handleToggle('marketingMessages')}
                label={t('Marketing Messages')}
                description={t('marketingMessagesDescription')}
                icon="Megaphone"
                color="primary"
              />
            </div>
          </div>

          {/* Status Summary */}
          <div className="pt-4 border-t border-border">
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="Info" size={16} color="var(--color-primary)" />
                <p className="text-sm font-medium text-primary">
                  {t('communicationPreferences.status.title')}
                </p>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>
                  • {t('communicationPreferences.status.language')}:{' '}
                  {languageOptions.find((l) => l.value === preferences.language)?.label}
                </p>
                <p>
                  • {t('communicationPreferences.status.activeFeatures')}:{' '}
                  {Object.values(preferences).filter(Boolean).length - 1} {t('communicationPreferences.status.enabled')}
                </p>
                <p>
                  • {t('communicationPreferences.status.lastUpdated')}:{' '}
                  {new Date().toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunicationPreferences;