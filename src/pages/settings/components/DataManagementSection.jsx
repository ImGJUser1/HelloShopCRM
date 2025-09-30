import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const DataManagementSection = ({ isExpanded, onToggle }) => {
  const [exportProgress, setExportProgress] = useState(null);
  const [importProgress, setImportProgress] = useState(null);

  const dataTypes = [
    {
      id: 'customers',
      name: 'Customer Data',
      description: 'Names, phone numbers, purchase history',
      icon: 'Users',
      count: 1247,
      lastExport: '2025-08-30',
      size: '2.3 MB'
    },
    {
      id: 'analytics',
      name: 'Analytics Data',
      description: 'Sales reports, message statistics',
      icon: 'BarChart3',
      count: 365,
      lastExport: '2025-08-29',
      size: '1.8 MB'
    },
    {
      id: 'payments',
      name: 'Payment Records',
      description: 'Transaction history, payment links',
      icon: 'CreditCard',
      count: 892,
      lastExport: '2025-08-28',
      size: '4.1 MB'
    },
    {
      id: 'campaigns',
      name: 'Campaign Data',
      description: 'Message templates, delivery reports',
      icon: 'Send',
      count: 156,
      lastExport: '2025-08-27',
      size: '0.9 MB'
    }
  ];

  const handleExport = async (dataType) => {
    setExportProgress({ type: dataType?.id, progress: 0 });
    
    // Simulate export progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setExportProgress({ type: dataType?.id, progress: i });
    }
    
    // Simulate file download
    const blob = new Blob([`${dataType.name} export data`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dataType?.id}_export_${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
    document.body?.appendChild(a);
    a?.click();
    document.body?.removeChild(a);
    URL.revokeObjectURL(url);
    
    setExportProgress(null);
  };

  const handleImport = async (dataType) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.xlsx';
    input.onchange = async (e) => {
      const file = e?.target?.files?.[0];
      if (file) {
        setImportProgress({ type: dataType?.id, progress: 0, fileName: file?.name });
        
        // Simulate import progress
        for (let i = 0; i <= 100; i += 15) {
          await new Promise(resolve => setTimeout(resolve, 300));
          setImportProgress({ type: dataType?.id, progress: i, fileName: file?.name });
        }
        
        setImportProgress(null);
        console.log(`Imported ${file?.name} for ${dataType?.name}`);
      }
    };
    input?.click();
  };

  const handleBackupAll = async () => {
    setExportProgress({ type: 'all', progress: 0 });
    
    // Simulate full backup
    for (let i = 0; i <= 100; i += 5) {
      await new Promise(resolve => setTimeout(resolve, 400));
      setExportProgress({ type: 'all', progress: i });
    }
    
    setExportProgress(null);
    console.log('Full backup completed');
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-card">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
            <Icon name="Database" size={20} color="var(--color-success)" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-heading font-semibold text-foreground">Data Management</h3>
            <p className="text-sm text-muted-foreground">Export, import and backup your business data</p>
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
          {/* Quick Actions */}
          <div className="pt-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="default"
                iconName="Download"
                iconPosition="left"
                onClick={handleBackupAll}
                disabled={exportProgress?.type === 'all'}
                loading={exportProgress?.type === 'all'}
                className="flex-1"
              >
                {exportProgress?.type === 'all' ? `Backing up... ${exportProgress?.progress}%` : 'Full Backup'}
              </Button>
              
              <Button
                variant="outline"
                iconName="Upload"
                iconPosition="left"
                className="flex-1"
              >
                Restore Backup
              </Button>
            </div>
          </div>

          {/* Data Types */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">Individual Data Types</h4>
            
            {dataTypes?.map(dataType => (
              <div key={dataType?.id} className="p-4 bg-muted/20 rounded-lg border border-border">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon name={dataType?.icon} size={16} color="var(--color-primary)" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{dataType?.name}</p>
                      <p className="text-xs text-muted-foreground">{dataType?.description}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-xs font-medium text-foreground">{dataType?.count?.toLocaleString('en-IN')} records</p>
                    <p className="text-xs text-muted-foreground">{dataType?.size}</p>
                  </div>
                </div>

                {/* Progress Bars */}
                {exportProgress?.type === dataType?.id && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">Exporting...</span>
                      <span className="text-xs text-muted-foreground">{exportProgress?.progress}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${exportProgress?.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {importProgress?.type === dataType?.id && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">Importing {importProgress?.fileName}...</span>
                      <span className="text-xs text-muted-foreground">{importProgress?.progress}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-success h-2 rounded-full transition-all duration-300"
                        style={{ width: `${importProgress?.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    Last export: {new Date(dataType.lastExport)?.toLocaleDateString('en-IN')}
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      iconName="Upload"
                      onClick={() => handleImport(dataType)}
                      disabled={importProgress?.type === dataType?.id || exportProgress?.type === dataType?.id}
                    >
                      Import
                    </Button>
                    
                    <Button
                      variant="default"
                      size="sm"
                      iconName="Download"
                      onClick={() => handleExport(dataType)}
                      disabled={exportProgress?.type === dataType?.id || importProgress?.type === dataType?.id}
                    >
                      Export
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Storage Info */}
          <div className="pt-4 border-t border-border">
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="HardDrive" size={16} color="var(--color-primary)" />
                <p className="text-sm font-medium text-primary">Storage Information</p>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• Total Data Size: 9.1 MB</p>
                <p>• Available Storage: 990.9 MB (99% free)</p>
                <p>• Last Full Backup: {new Date(Date.now() - 86400000)?.toLocaleDateString('en-IN')}</p>
                <p>• Auto-backup: Enabled (Weekly)</p>
              </div>
            </div>
          </div>

          {/* Data Retention Policy */}
          <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
            <div className="flex items-start space-x-3">
              <Icon name="Clock" size={16} color="var(--color-warning)" />
              <div>
                <p className="text-sm font-medium text-warning">Data Retention Policy</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Customer data is retained for 7 years as per Indian business regulations. 
                  Analytics data is kept for 3 years. You can request data deletion anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataManagementSection;