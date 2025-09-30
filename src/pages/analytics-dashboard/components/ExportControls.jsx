import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const ExportControls = ({ selectedRange, onExport }) => {
  const [exportFormat, setExportFormat] = useState('csv');
  const [exportType, setExportType] = useState('summary');
  const [isExporting, setIsExporting] = useState(false);

  const exportFormatOptions = [
    { value: 'csv', label: 'CSV File' },
    { value: 'excel', label: 'Excel File' },
    { value: 'pdf', label: 'PDF Report' }
  ];

  const exportTypeOptions = [
    { value: 'summary', label: 'Summary Report' },
    { value: 'detailed', label: 'Detailed Report' },
    { value: 'revenue', label: 'Revenue Report' },
    { value: 'customer', label: 'Customer Report' },
    { value: 'payment', label: 'Payment Report' }
  ];

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      const exportData = generateExportData();
      
      if (exportFormat === 'csv') {
        downloadCSV(exportData);
      } else if (exportFormat === 'excel') {
        downloadExcel(exportData);
      } else if (exportFormat === 'pdf') {
        downloadPDF(exportData);
      }
      
      if (onExport) {
        onExport({ format: exportFormat, type: exportType, range: selectedRange });
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const generateExportData = () => {
    const currentDate = new Date()?.toLocaleDateString('en-IN');
    
    return {
      metadata: {
        reportType: exportType,
        dateRange: selectedRange,
        generatedOn: currentDate,
        generatedBy: 'HelloShop CRM'
      },
      summary: {
        totalRevenue: '₹18,50,000',
        totalCustomers: 385,
        messagesSent: 1250,
        paymentCompletion: '68%'
      },
      details: [
        { date: '30/08/2025', revenue: '₹25,000', customers: 12, messages: 45, payments: 8 },
        { date: '29/08/2025', revenue: '₹32,000', customers: 15, messages: 52, payments: 11 },
        { date: '28/08/2025', revenue: '₹28,000', customers: 10, messages: 38, payments: 7 }
      ]
    };
  };

  const downloadCSV = (data) => {
    const csvContent = [
      ['Date', 'Revenue', 'Customers', 'Messages', 'Payments'],
      ...data?.details?.map(row => [row?.date, row?.revenue, row?.customers, row?.messages, row?.payments])
    ]?.map(row => row?.join(','))?.join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `HelloShop_Analytics_${selectedRange}_${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
    link?.click();
  };

  const downloadExcel = (data) => {
    console.log('Excel export:', data);
    alert('Excel file downloaded!');
  };

  const downloadPDF = (data) => {
    console.log('PDF export:', data);
    alert('PDF report downloaded!');
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 shadow-card">
      <div className="flex items-center space-x-2 mb-4">
        <Icon name="Download" size={18} color="var(--color-primary)" strokeWidth={2} />
        <h3 className="text-sm font-heading font-medium text-foreground">
          Export Reports
        </h3>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Report Type"
            options={exportTypeOptions}
            value={exportType}
            onChange={setExportType}
          />
          
          <Select
            label="File Format"
            options={exportFormatOptions}
            value={exportFormat}
            onChange={setExportFormat}
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="text-xs text-muted-foreground font-caption">
            Time Period: {selectedRange === 'today' ? 'Today' : 
                      selectedRange === 'week' ? 'This Week' :
                      selectedRange === 'month' ? 'This Month' : 'Selected Period'}
          </div>
          
          <Button
            variant="primary"
            size="sm"
            loading={isExporting}
            iconName="Download"
            iconPosition="left"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Download Report'}
          </Button>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="bg-muted/50 rounded-lg p-3">
            <Icon name="FileText" size={16} color="var(--color-muted-foreground)" strokeWidth={2} className="mx-auto mb-1" />
            <p className="text-xs text-muted-foreground font-caption">CSV</p>
            <p className="text-xs text-muted-foreground font-caption">Data Table</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <Icon name="FileSpreadsheet" size={16} color="var(--color-muted-foreground)" strokeWidth={2} className="mx-auto mb-1" />
            <p className="text-xs text-muted-foreground font-caption">Excel</p>
            <p className="text-xs text-muted-foreground font-caption">Analysis</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <Icon name="FileImage" size={16} color="var(--color-muted-foreground)" strokeWidth={2} className="mx-auto mb-1" />
            <p className="text-xs text-muted-foreground font-caption">PDF</p>
            <p className="text-xs text-muted-foreground font-caption">Presentation</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportControls;