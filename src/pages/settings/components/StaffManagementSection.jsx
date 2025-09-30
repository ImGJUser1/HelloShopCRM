import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const StaffManagementSection = ({ isExpanded, onToggle }) => {
  const [staffMembers, setStaffMembers] = useState([
    {
      id: 1,
      name: "Priya Sharma",
      email: "priya@helloshop.com",
      phone: "+91 98765 43211",
      role: "admin",
      status: "active",
      lastActive: "2025-08-31T08:30:00",
      permissions: ["customers", "payments", "analytics", "settings"]
    },
    {
      id: 2,
      name: "Rajesh Kumar",
      email: "rajesh@helloshop.com",
      phone: "+91 98765 43212",
      role: "staff",
      status: "active",
      lastActive: "2025-08-31T07:45:00",
      permissions: ["customers", "payments"]
    },
    {
      id: 3,
      name: "Anita Reddy",
      email: "anita@helloshop.com",
      phone: "+91 98765 43213",
      role: "viewer",
      status: "inactive",
      lastActive: "2025-08-30T18:20:00",
      permissions: ["customers"]
    }
  ]);

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteData, setInviteData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "staff"
  });

  const roleOptions = [
    { 
      value: "admin", 
      label: "Admin", 
      description: "Full access to all features and settings" 
    },
    { 
      value: "staff", 
      label: "Staff", 
      description: "Access to customers and payments" 
    },
    { 
      value: "viewer", 
      label: "Viewer", 
      description: "Read-only access to customer data" 
    }
  ];

  const permissionMatrix = {
    admin: ["customers", "payments", "analytics", "settings", "staff"],
    staff: ["customers", "payments"],
    viewer: ["customers"]
  };

  const handleInviteInputChange = (field, value) => {
    setInviteData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSendInvite = () => {
    const newStaff = {
      id: staffMembers?.length + 1,
      ...inviteData,
      status: "pending",
      lastActive: null,
      permissions: permissionMatrix?.[inviteData?.role]
    };
    
    setStaffMembers(prev => [...prev, newStaff]);
    setInviteData({ name: "", email: "", phone: "", role: "staff" });
    setShowInviteForm(false);
    console.log('Sending invite to:', inviteData);
  };

  const handleRemoveStaff = (staffId) => {
    setStaffMembers(prev => prev?.filter(staff => staff?.id !== staffId));
  };

  const handleToggleStatus = (staffId) => {
    setStaffMembers(prev => prev?.map(staff => 
      staff?.id === staffId 
        ? { ...staff, status: staff?.status === 'active' ? 'inactive' : 'active' }
        : staff
    ));
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'text-error';
      case 'staff': return 'text-primary';
      case 'viewer': return 'text-muted-foreground';
      default: return 'text-foreground';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-success';
      case 'inactive': return 'bg-muted';
      case 'pending': return 'bg-warning';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-card">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
            <Icon name="Users" size={20} color="var(--color-warning)" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-heading font-semibold text-foreground">Staff Management</h3>
            <p className="text-sm text-muted-foreground">Manage team members and permissions</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-muted-foreground">{staffMembers?.length} members</span>
          <Icon 
            name={isExpanded ? "ChevronUp" : "ChevronDown"} 
            size={20} 
            color="var(--color-muted-foreground)" 
          />
        </div>
      </button>
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-border">
          {/* Add Staff Button */}
          <div className="pt-4 flex justify-between items-center">
            <h4 className="text-sm font-medium text-foreground">Team Members</h4>
            <Button
              variant="default"
              size="sm"
              iconName="UserPlus"
              iconPosition="left"
              onClick={() => setShowInviteForm(!showInviteForm)}
            >
              Invite Staff
            </Button>
          </div>

          {/* Invite Form */}
          {showInviteForm && (
            <div className="p-4 bg-muted/30 rounded-lg border border-border space-y-4">
              <h5 className="text-sm font-medium text-foreground">Invite New Staff Member</h5>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  type="text"
                  value={inviteData?.name}
                  onChange={(e) => handleInviteInputChange('name', e?.target?.value)}
                  placeholder="Enter full name"
                  required
                />

                <Input
                  label="Phone Number"
                  type="tel"
                  value={inviteData?.phone}
                  onChange={(e) => handleInviteInputChange('phone', e?.target?.value)}
                  placeholder="+91 98765 43210"
                  required
                />

                <Input
                  label="Email Address"
                  type="email"
                  value={inviteData?.email}
                  onChange={(e) => handleInviteInputChange('email', e?.target?.value)}
                  placeholder="staff@example.com"
                  required
                />

                <Select
                  label="Role"
                  options={roleOptions}
                  value={inviteData?.role}
                  onChange={(value) => handleInviteInputChange('role', value)}
                  description="Determines access permissions"
                />
              </div>

              {/* Permission Preview */}
              <div className="p-3 bg-card rounded border">
                <p className="text-xs font-medium text-foreground mb-2">Permissions for {inviteData?.role}:</p>
                <div className="flex flex-wrap gap-2">
                  {permissionMatrix?.[inviteData?.role]?.map(permission => (
                    <span 
                      key={permission}
                      className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full capitalize"
                    >
                      {permission}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowInviteForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  iconName="Send"
                  iconPosition="left"
                  onClick={handleSendInvite}
                  disabled={!inviteData?.name || !inviteData?.email || !inviteData?.phone}
                >
                  Send Invite
                </Button>
              </div>
            </div>
          )}

          {/* Staff List */}
          <div className="space-y-3">
            {staffMembers?.map(staff => (
              <div key={staff?.id} className="p-4 bg-muted/20 rounded-lg border border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Icon name="User" size={16} color="var(--color-primary)" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-foreground">{staff?.name}</p>
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(staff?.status)}`} />
                      </div>
                      <p className="text-xs text-muted-foreground">{staff?.email}</p>
                      <p className="text-xs text-muted-foreground">{staff?.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <p className={`text-xs font-medium capitalize ${getRoleColor(staff?.role)}`}>
                        {staff?.role}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {staff?.status}
                      </p>
                      {staff?.lastActive && (
                        <p className="text-xs text-muted-foreground">
                          {new Date(staff.lastActive)?.toLocaleDateString('en-IN')}
                        </p>
                      )}
                    </div>

                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleToggleStatus(staff?.id)}
                        className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                        title={staff?.status === 'active' ? 'Deactivate' : 'Activate'}
                      >
                        <Icon name={staff?.status === 'active' ? "UserX" : "UserCheck"} size={14} />
                      </button>
                      
                      {staff?.role !== 'admin' && (
                        <button
                          onClick={() => handleRemoveStaff(staff?.id)}
                          className="p-1 text-muted-foreground hover:text-error transition-colors"
                          title="Remove staff"
                        >
                          <Icon name="Trash2" size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Permissions */}
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="flex flex-wrap gap-1">
                    {staff?.permissions?.map(permission => (
                      <span 
                        key={permission}
                        className="px-2 py-1 bg-card text-muted-foreground text-xs rounded border capitalize"
                      >
                        {permission}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffManagementSection;