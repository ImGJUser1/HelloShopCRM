import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PWASettingsSection = ({ isExpanded, onToggle }) => {
  const [pwaSettings, setPwaSettings] = useState({
    offlineCaching: true,
    autoUpdates: true,
    pushNotifications: false,
    backgroundSync: true,
    dataUsageOptimization: true,
    installPrompt: true
  });

  const [cacheStats] = useState({
    totalSize: "12.4 MB",
    customerData: "4.2 MB",
    images: "6.1 MB",
    appFiles: "2.1 MB",
    lastCleared: "2025-08-25"
  });

  const [updateStatus] = useState({
    currentVersion: "1.2.3",
    latestVersion: "1.2.4",
    updateAvailable: true,
    lastChecked: "2025-08-31T09:00:00"
  });

  const handleToggleSetting = (key) => {
    setPwaSettings(prev => ({
      ...prev,
      [key]: !prev?.[key]
    }));
  };

  const handleClearCache = () => {
    console.log('Clearing app cache...');
    // Clear cache implementation
  };

  const handleForceUpdate = () => {
    console.log('Forcing app update...');
    // Force update implementation
  };

  const handleInstallApp = () => {
    console.log('Installing PWA...');
    // PWA installation prompt
  };

  const ToggleSwitch = ({ enabled, onToggle, label, description, icon, color = "primary" }) => (
    <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex items-center space-x-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
          color === 'primary' ? 'bg-primary/10' :
          color === 'secondary' ? 'bg-secondary/10' :
          color === 'accent'? 'bg-accent/10' : 'bg-muted'
        }`}>
          <Icon 
            name={icon} 
            size={16} 
            color={
              color === 'primary' ? 'var(--color-primary)' :
              color === 'secondary' ? 'var(--color-secondary)' :
              color === 'accent' ? 'var(--color-accent)' :
              'var(--color-muted-foreground)'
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
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-primary' : 'bg-muted'
        }`}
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
    <div className="bg-card rounded-lg border border-border shadow-card">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
            <Icon name="Smartphone" size={20} color="var(--color-accent)" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-heading font-semibold text-foreground">PWA Settings</h3>
            <p className="text-sm text-muted-foreground">App installation and offline features</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {updateStatus?.updateAvailable && (
            <div className="w-2 h-2 bg-warning rounded-full animate-pulse" />
          )}
          <Icon 
            name={isExpanded ? "ChevronUp" : "ChevronDown"} 
            size={20} 
            color="var(--color-muted-foreground)" 
          />
        </div>
      </button>
      {isExpanded && (
        <div className="px-4 pb-4 space-y-6 border-t border-border">
          {/* App Installation */}
          <div className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-medium text-foreground">App Installation</h4>
                <p className="text-xs text-muted-foreground">Install HelloShop as a native app</p>
              </div>
              <Button
                variant="default"
                size="sm"
                iconName="Download"
                iconPosition="left"
                onClick={handleInstallApp}
              >
                Install App
              </Button>
            </div>

            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <Icon name="Smartphone" size={16} color="var(--color-primary)" />
                <div>
                  <p className="text-sm font-medium text-primary">Benefits of Installing</p>
                  <ul className="text-xs text-muted-foreground mt-1 space-y-1">
                    <li>• Faster loading and better performance</li>
                    <li>• Works offline with cached data</li>
                    <li>• Native app experience on mobile</li>
                    <li>• Push notifications support</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Update Management */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-medium text-foreground">App Updates</h4>
                <p className="text-xs text-muted-foreground">
                  Current: v{updateStatus?.currentVersion} | Latest: v{updateStatus?.latestVersion}
                </p>
              </div>
              {updateStatus?.updateAvailable && (
                <Button
                  variant="default"
                  size="sm"
                  iconName="RefreshCw"
                  iconPosition="left"
                  onClick={handleForceUpdate}
                >
                  Update Now
                </Button>
              )}
            </div>

            {updateStatus?.updateAvailable && (
              <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg mb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="AlertCircle" size={16} color="var(--color-warning)" />
                  <p className="text-sm font-medium text-warning">Update Available</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  Version {updateStatus?.latestVersion} includes bug fixes and performance improvements.
                </p>
              </div>
            )}

            <ToggleSwitch
              enabled={pwaSettings?.autoUpdates}
              onToggle={() => handleToggleSetting('autoUpdates')}
              label="Automatic Updates"
              description="Install updates automatically in background"
              icon="Download"
              color="primary"
            />
          </div>

          {/* Offline & Caching */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-4">Offline & Caching</h4>
            
            <div className="space-y-3 mb-4">
              <ToggleSwitch
                enabled={pwaSettings?.offlineCaching}
                onToggle={() => handleToggleSetting('offlineCaching')}
                label="Offline Caching"
                description="Store data locally for offline access"
                icon="HardDrive"
                color="primary"
              />

              <ToggleSwitch
                enabled={pwaSettings?.backgroundSync}
                onToggle={() => handleToggleSetting('backgroundSync')}
                label="Background Sync"
                description="Sync data when connection is restored"
                icon="RefreshCw"
                color="secondary"
              />

              <ToggleSwitch
                enabled={pwaSettings?.dataUsageOptimization}
                onToggle={() => handleToggleSetting('dataUsageOptimization')}
                label="Data Usage Optimization"
                description="Reduce data usage on mobile networks"
                icon="Wifi"
                color="accent"
              />
            </div>

            {/* Cache Statistics */}
            <div className="p-4 bg-muted/20 rounded-lg border border-border">
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-sm font-medium text-foreground">Cache Storage</h5>
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Trash2"
                  onClick={handleClearCache}
                >
                  Clear Cache
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-muted-foreground">Total Size</p>
                  <p className="font-medium text-foreground">{cacheStats?.totalSize}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Customer Data</p>
                  <p className="font-medium text-foreground">{cacheStats?.customerData}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Images</p>
                  <p className="font-medium text-foreground">{cacheStats?.images}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">App Files</p>
                  <p className="font-medium text-foreground">{cacheStats?.appFiles}</p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mt-3">
                Last cleared: {new Date(cacheStats.lastCleared)?.toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>

          {/* Notifications */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-4">Push Notifications</h4>
            
            <ToggleSwitch
              enabled={pwaSettings?.pushNotifications}
              onToggle={() => handleToggleSetting('pushNotifications')}
              label="Push Notifications"
              description="Receive notifications even when app is closed"
              icon="Bell"
              color="primary"
            />

            {!pwaSettings?.pushNotifications && (
              <div className="mt-3 p-3 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground">
                  Enable push notifications to receive payment alerts, customer messages, and important updates.
                </p>
              </div>
            )}
          </div>

          {/* Performance Info */}
          <div className="pt-4 border-t border-border">
            <div className="p-4 bg-success/5 border border-success/20 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="Zap" size={16} color="var(--color-success)" />
                <p className="text-sm font-medium text-success">Performance Status</p>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• App loads 3x faster when installed</p>
                <p>• {pwaSettings?.offlineCaching ? 'Offline mode enabled' : 'Offline mode disabled'}</p>
                <p>• {pwaSettings?.dataUsageOptimization ? 'Data usage optimized' : 'Standard data usage'}</p>
                <p>• Last performance check: {new Date()?.toLocaleDateString('en-IN')}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PWASettingsSection;