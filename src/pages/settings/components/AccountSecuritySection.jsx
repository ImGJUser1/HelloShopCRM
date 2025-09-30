import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const AccountSecuritySection = ({ isExpanded, onToggle }) => {
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
    loginNotifications: true,
    sessionTimeout: "30",
    passwordLastChanged: "2025-08-15"
  });

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [activeSessions] = useState([
    {
      id: 1,
      device: "Chrome on Windows",
      location: "Bangalore, Karnataka",
      ipAddress: "192.168.1.100",
      lastActive: "2025-08-31T09:30:00",
      current: true
    },
    {
      id: 2,
      device: "Mobile App on Android",
      location: "Bangalore, Karnataka",
      ipAddress: "192.168.1.101",
      lastActive: "2025-08-31T08:15:00",
      current: false
    },
    {
      id: 3,
      device: "Safari on iPhone",
      location: "Mumbai, Maharashtra",
      ipAddress: "203.192.12.45",
      lastActive: "2025-08-30T22:45:00",
      current: false
    }
  ]);

  const handleToggleSetting = (key) => {
    setSecuritySettings(prev => ({
      ...prev,
      [key]: !prev?.[key]
    }));
  };

  const handlePasswordInputChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePasswordChange = () => {
    if (passwordData?.newPassword !== passwordData?.confirmPassword) {
      console.log('Passwords do not match');
      return;
    }
    
    console.log('Changing password...');
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setShowPasswordForm(false);
    setSecuritySettings(prev => ({
      ...prev,
      passwordLastChanged: new Date()?.toISOString()?.split('T')?.[0]
    }));
  };

  const handleTerminateSession = (sessionId) => {
    console.log('Terminating session:', sessionId);
  };

  const handleTerminateAllSessions = () => {
    console.log('Terminating all other sessions');
  };

  const handleEnable2FA = () => {
    console.log('Setting up 2FA...');
    setSecuritySettings(prev => ({
      ...prev,
      twoFactorEnabled: true
    }));
  };

  const getDeviceIcon = (device) => {
    if (device?.includes('Mobile') || device?.includes('iPhone')) return 'Smartphone';
    if (device?.includes('Chrome') || device?.includes('Safari')) return 'Monitor';
    return 'Laptop';
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-card">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-error/10 rounded-lg flex items-center justify-center">
            <Icon name="Shield" size={20} color="var(--color-error)" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-heading font-semibold text-foreground">Account Security</h3>
            <p className="text-sm text-muted-foreground">Password, 2FA and session management</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${securitySettings?.twoFactorEnabled ? 'bg-success' : 'bg-warning'}`} />
          <Icon 
            name={isExpanded ? "ChevronUp" : "ChevronDown"} 
            size={20} 
            color="var(--color-muted-foreground)" 
          />
        </div>
      </button>
      {isExpanded && (
        <div className="px-4 pb-4 space-y-6 border-t border-border">
          {/* Password Management */}
          <div className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-medium text-foreground">Password Security</h4>
                <p className="text-xs text-muted-foreground">
                  Last changed: {new Date(securitySettings.passwordLastChanged)?.toLocaleDateString('en-IN')}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                iconName="Key"
                iconPosition="left"
                onClick={() => setShowPasswordForm(!showPasswordForm)}
              >
                Change Password
              </Button>
            </div>

            {showPasswordForm && (
              <div className="p-4 bg-muted/30 rounded-lg border border-border space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  value={passwordData?.currentPassword}
                  onChange={(e) => handlePasswordInputChange('currentPassword', e?.target?.value)}
                  placeholder="Enter current password"
                  required
                />

                <Input
                  label="New Password"
                  type="password"
                  value={passwordData?.newPassword}
                  onChange={(e) => handlePasswordInputChange('newPassword', e?.target?.value)}
                  placeholder="Enter new password"
                  description="Must be at least 8 characters with numbers and symbols"
                  required
                />

                <Input
                  label="Confirm New Password"
                  type="password"
                  value={passwordData?.confirmPassword}
                  onChange={(e) => handlePasswordInputChange('confirmPassword', e?.target?.value)}
                  placeholder="Confirm new password"
                  error={passwordData?.confirmPassword && passwordData?.newPassword !== passwordData?.confirmPassword ? "Passwords do not match" : ""}
                  required
                />

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPasswordForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    iconName="Save"
                    iconPosition="left"
                    onClick={handlePasswordChange}
                    disabled={!passwordData?.currentPassword || !passwordData?.newPassword || passwordData?.newPassword !== passwordData?.confirmPassword}
                  >
                    Update Password
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Two-Factor Authentication */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center">
                  <Icon name="Smartphone" size={16} color="var(--color-success)" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Two-Factor Authentication</p>
                  <p className="text-xs text-muted-foreground">
                    {securitySettings?.twoFactorEnabled ? 'Enabled via SMS' : 'Add extra security to your account'}
                  </p>
                </div>
              </div>
              
              {securitySettings?.twoFactorEnabled ? (
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Settings"
                  onClick={() => console.log('Configure 2FA')}
                >
                  Configure
                </Button>
              ) : (
                <Button
                  variant="default"
                  size="sm"
                  iconName="Shield"
                  iconPosition="left"
                  onClick={handleEnable2FA}
                >
                  Enable 2FA
                </Button>
              )}
            </div>
          </div>

          {/* Security Preferences */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-4">Security Preferences</h4>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-foreground">Login Notifications</p>
                  <p className="text-xs text-muted-foreground">Get notified of new login attempts</p>
                </div>
                <button
                  onClick={() => handleToggleSetting('loginNotifications')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    securitySettings?.loginNotifications ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      securitySettings?.loginNotifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-foreground">Session Timeout</p>
                  <span className="text-xs text-muted-foreground">{securitySettings?.sessionTimeout} minutes</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">Auto-logout after inactivity</p>
                <input
                  type="range"
                  min="15"
                  max="120"
                  step="15"
                  value={securitySettings?.sessionTimeout}
                  onChange={(e) => setSecuritySettings(prev => ({ ...prev, sessionTimeout: e?.target?.value }))}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>15 min</span>
                  <span>2 hours</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Sessions */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-foreground">Active Sessions</h4>
              <Button
                variant="outline"
                size="sm"
                iconName="LogOut"
                onClick={handleTerminateAllSessions}
              >
                End All Others
              </Button>
            </div>

            <div className="space-y-3">
              {activeSessions?.map(session => (
                <div key={session?.id} className="p-4 bg-muted/20 rounded-lg border border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Icon name={getDeviceIcon(session?.device)} size={16} color="var(--color-primary)" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium text-foreground">{session?.device}</p>
                          {session?.current && (
                            <span className="px-2 py-1 bg-success/10 text-success text-xs rounded-full">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{session?.location}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(session.lastActive)?.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {!session?.current && (
                      <Button
                        variant="outline"
                        size="sm"
                        iconName="X"
                        onClick={() => handleTerminateSession(session?.id)}
                      >
                        End
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security Status */}
          <div className="pt-4 border-t border-border">
            <div className={`p-4 rounded-lg border ${
              securitySettings?.twoFactorEnabled 
                ? 'bg-success/10 border-success/20' :'bg-warning/10 border-warning/20'
            }`}>
              <div className="flex items-center space-x-2 mb-2">
                <Icon 
                  name={securitySettings?.twoFactorEnabled ? "ShieldCheck" : "AlertTriangle"} 
                  size={16} 
                  color={securitySettings?.twoFactorEnabled ? "var(--color-success)" : "var(--color-warning)"} 
                />
                <p className={`text-sm font-medium ${
                  securitySettings?.twoFactorEnabled ? 'text-success' : 'text-warning'
                }`}>
                  Security Score: {securitySettings?.twoFactorEnabled ? 'High' : 'Medium'}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {securitySettings?.twoFactorEnabled 
                  ? 'Your account is well protected with 2FA enabled.' :'Enable 2FA to improve your account security.'
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountSecuritySection;