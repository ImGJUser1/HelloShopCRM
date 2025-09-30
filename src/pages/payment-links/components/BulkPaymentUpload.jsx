import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const BulkPaymentUpload = ({ onBulkCreate, isLoading = false }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [errors, setErrors] = useState([]);
  const fileInputRef = useRef(null);

  const sampleData = [
    { name: 'Priya Sharma', phone: '9876543210', amount: '2500', description: 'Silk Saree' },
    { name: 'Rajesh Kumar', phone: '9876543211', amount: '1200', description: 'Cotton Kurta' },
    { name: 'Anita Patel', phone: '9876543212', amount: '3500', description: 'Designer Lehenga' }
  ];

  const handleDrag = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (e?.type === 'dragenter' || e?.type === 'dragover') {
      setDragActive(true);
    } else if (e?.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setDragActive(false);
    
    if (e?.dataTransfer?.files && e?.dataTransfer?.files?.[0]) {
      handleFile(e?.dataTransfer?.files?.[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e?.target?.files && e?.target?.files?.[0]) {
      handleFile(e?.target?.files?.[0]);
    }
  };

  const handleFile = (file) => {
    if (file?.type !== 'text/csv' && !file?.name?.endsWith('.csv')) {
      setErrors(['Please upload a CSV file']);
      return;
    }

    setUploadedFile(file);
    setErrors([]);

    // Parse CSV file
    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e?.target?.result;
      const lines = csv?.split('\n');
      const headers = lines?.[0]?.split(',')?.map(h => h?.trim()?.toLowerCase());
      
      const requiredHeaders = ['name', 'phone', 'amount', 'description'];
      const missingHeaders = requiredHeaders?.filter(h => !headers?.includes(h));
      
      if (missingHeaders?.length > 0) {
        setErrors([`Missing required columns: ${missingHeaders?.join(', ')}`]);
        return;
      }

      const data = [];
      const newErrors = [];

      for (let i = 1; i < lines?.length; i++) {
        if (lines?.[i]?.trim() === '') continue;
        
        const values = lines?.[i]?.split(',')?.map(v => v?.trim());
        const row = {};
        
        headers?.forEach((header, index) => {
          row[header] = values?.[index] || '';
        });

        // Validate row
        const rowErrors = [];
        if (!row?.name) rowErrors?.push(`Row ${i}: Name is required`);
        if (!row?.phone || !/^\d{10}$/?.test(row?.phone)) {
          rowErrors?.push(`Row ${i}: Valid 10-digit phone number required`);
        }
        if (!row?.amount || isNaN(parseFloat(row?.amount)) || parseFloat(row?.amount) <= 0) {
          rowErrors?.push(`Row ${i}: Valid amount required`);
        }
        if (!row?.description) rowErrors?.push(`Row ${i}: Description is required`);

        if (rowErrors?.length > 0) {
          newErrors?.push(...rowErrors);
        } else {
          data?.push({
            ...row,
            amount: parseFloat(row?.amount),
            id: `temp-${i}`
          });
        }
      }

      setErrors(newErrors);
      setPreviewData(data);
    };

    reader?.readAsText(file);
  };

  const downloadSample = () => {
    const csvContent = [
      'name,phone,amount,description',
      ...sampleData?.map(row => `${row?.name},${row?.phone},${row?.amount},${row?.description}`)
    ]?.join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL?.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payment_links_sample.csv';
    a?.click();
    window.URL?.revokeObjectURL(url);
  };

  const handleBulkCreate = () => {
    if (previewData?.length > 0 && errors?.length === 0) {
      onBulkCreate(previewData);
      // Reset form
      setUploadedFile(null);
      setPreviewData([]);
      setErrors([]);
      if (fileInputRef?.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })?.format(amount);
  };

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
            <Icon name="Upload" size={20} color="var(--color-accent)" />
          </div>
          <div>
            <h2 className="text-lg font-heading font-semibold text-foreground">Bulk Upload</h2>
            <p className="text-sm text-muted-foreground">Create multiple payment links at once</p>
          </div>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          iconName="Download"
          onClick={downloadSample}
        >
          Sample CSV
        </Button>
      </div>
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
          dragActive 
            ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50 hover:bg-muted/20'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-4">
          <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto">
            <Icon name="FileText" size={24} color="var(--color-muted-foreground)" />
          </div>
          
          <div>
            <h3 className="text-lg font-heading font-medium text-foreground mb-2">
              {uploadedFile ? uploadedFile?.name : 'Drop your CSV file here'}
            </h3>
            <p className="text-muted-foreground">
              or <span className="text-primary font-medium">browse</span> to choose a file
            </p>
          </div>
          
          <div className="text-xs text-muted-foreground">
            Supported format: CSV with columns: name, phone, amount, description
          </div>
        </div>
      </div>
      {/* Errors */}
      {errors?.length > 0 && (
        <div className="mt-4 p-4 bg-error/5 border border-error/20 rounded-lg">
          <div className="flex items-start space-x-2">
            <Icon name="AlertCircle" size={16} color="var(--color-error)" className="mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-error mb-1">Upload Errors</h4>
              <ul className="text-xs text-error/80 space-y-1">
                {errors?.slice(0, 5)?.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
                {errors?.length > 5 && (
                  <li>• ... and {errors?.length - 5} more errors</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
      {/* Preview */}
      {previewData?.length > 0 && errors?.length === 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-heading font-medium text-foreground">
              Preview ({previewData?.length} links)
            </h3>
            <Button
              variant="default"
              loading={isLoading}
              iconName="Upload"
              onClick={handleBulkCreate}
            >
              Create All Links
            </Button>
          </div>
          
          <div className="max-h-64 overflow-y-auto border border-border rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-muted/20 sticky top-0">
                <tr>
                  <th className="text-left p-3 font-medium text-foreground">Customer</th>
                  <th className="text-left p-3 font-medium text-foreground">Phone</th>
                  <th className="text-left p-3 font-medium text-foreground">Amount</th>
                  <th className="text-left p-3 font-medium text-foreground">Description</th>
                </tr>
              </thead>
              <tbody>
                {previewData?.slice(0, 10)?.map((row, index) => (
                  <tr key={row?.id} className="border-t border-border">
                    <td className="p-3 text-foreground">{row?.name}</td>
                    <td className="p-3 text-muted-foreground">{row?.phone}</td>
                    <td className="p-3 font-data font-medium text-foreground">
                      {formatAmount(row?.amount)}
                    </td>
                    <td className="p-3 text-muted-foreground truncate max-w-32">
                      {row?.description}
                    </td>
                  </tr>
                ))}
                {previewData?.length > 10 && (
                  <tr className="border-t border-border">
                    <td colSpan="4" className="p-3 text-center text-muted-foreground">
                      ... and {previewData?.length - 10} more rows
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkPaymentUpload;