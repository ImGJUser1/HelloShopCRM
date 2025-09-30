import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CSVImportModal = ({ isOpen, onClose, onImport }) => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [validationErrors, setValidationErrors] = useState([]);
  const [previewData, setPreviewData] = useState([]);
  const fileInputRef = useRef(null);

  const sampleCSVData = `name,phone,email,tags,address
"Priya Sharma",9876543210,"priya@email.com","VIP,Regular","123 MG Road, Bangalore" "Rajesh Kumar",9876543211,"rajesh@email.com","New","456 Park Street, Delhi" "Anita Singh",9876543212,"anita@email.com","Regular","789 Brigade Road, Mumbai"`;

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    setValidationErrors([]);
    setPreviewData([]);
    
    if (selectedFile) {
      validateAndPreviewCSV(selectedFile);
    }
  };

  const validateAndPreviewCSV = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csv = e?.target?.result;
        const lines = csv?.split('\n')?.filter(line => line?.trim());
        
        if (lines?.length < 2) {
          setValidationErrors(['CSV file must contain at least a header row and one data row']);
          return;
        }

        const headers = lines?.[0]?.split(',')?.map(h => h?.replace(/"/g, '')?.trim()?.toLowerCase());
        const requiredHeaders = ['name', 'phone'];
        const missingHeaders = requiredHeaders?.filter(h => !headers?.includes(h));
        
        if (missingHeaders?.length > 0) {
          setValidationErrors([`Missing required columns: ${missingHeaders?.join(', ')}`]);
          return;
        }

        // Preview first 5 rows
        const preview = lines?.slice(1, 6)?.map((line, index) => {
          const values = line?.split(',')?.map(v => v?.replace(/"/g, '')?.trim());
          const row = {};
          headers?.forEach((header, i) => {
            row[header] = values?.[i] || '';
          });
          return { ...row, rowNumber: index + 2 };
        });

        setPreviewData(preview);
        
        // Validate phone numbers
        const phoneErrors = [];
        preview?.forEach(row => {
          if (row?.phone && !/^[6-9]\d{9}$/?.test(row?.phone?.replace(/\D/g, ''))) {
            phoneErrors?.push(`Row ${row?.rowNumber}: Invalid phone number format`);
          }
        });
        
        setValidationErrors(phoneErrors);
        
      } catch (error) {
        setValidationErrors(['Error reading CSV file. Please check the file format.']);
      }
    };
    reader?.readAsText(file);
  };

  const handleImport = async () => {
    if (!file || validationErrors?.length > 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const csv = e?.target?.result;
          const lines = csv?.split('\n')?.filter(line => line?.trim());
          const headers = lines?.[0]?.split(',')?.map(h => h?.replace(/"/g, '')?.trim()?.toLowerCase());
          
          const customers = lines?.slice(1)?.map((line, index) => {
            const values = line?.split(',')?.map(v => v?.replace(/"/g, '')?.trim());
            const customer = {
              id: `import_${Date.now()}_${index}`,
              totalSpent: 0,
              lastPurchase: new Date()?.toISOString(),
              purchaseHistory: [],
              isOnline: false,
              avatar: null,
              createdAt: new Date()?.toISOString(),
            };
            
            headers?.forEach((header, i) => {
              if (header === 'tags' && values?.[i]) {
                customer[header] = values?.[i]?.split(';')?.map(tag => tag?.trim());
              } else {
                customer[header] = values?.[i] || '';
              }
            });
            
            return customer;
          });

          clearInterval(progressInterval);
          setUploadProgress(100);
          
          setTimeout(async () => {
            await onImport(customers);
            handleClose();
          }, 500);
          
        } catch (error) {
          setValidationErrors(['Error processing CSV file']);
          setIsUploading(false);
        }
      };
      reader?.readAsText(file);
      
    } catch (error) {
      setValidationErrors(['Import failed. Please try again.']);
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (!isUploading) {
      setFile(null);
      setValidationErrors([]);
      setPreviewData([]);
      setUploadProgress(0);
      onClose();
    }
  };

  const downloadSampleCSV = () => {
    const blob = new Blob([sampleCSVData], { type: 'text/csv' });
    const url = window.URL?.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_customers.csv';
    a?.click();
    window.URL?.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-999" onClick={handleClose} />
      {/* Modal */}
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-full lg:max-w-2xl z-1000">
        <div className="bg-card rounded-lg shadow-floating border border-border max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-lg font-heading font-semibold text-foreground">
                Import Customers
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Upload a CSV file to add multiple customers at once
              </p>
            </div>
            <button
              onClick={handleClose}
              disabled={isUploading}
              className="p-2 rounded-lg hover:bg-muted transition-colors duration-200 disabled:opacity-50"
            >
              <Icon name="X" size={20} color="var(--color-muted-foreground)" />
            </button>
          </div>

          <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
            {/* Sample CSV Download */}
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-body font-medium text-foreground">Need a template?</h3>
                  <p className="text-sm text-muted-foreground">
                    Download our sample CSV file to see the correct format
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadSampleCSV}
                  iconName="Download"
                  iconPosition="left"
                >
                  Sample CSV
                </Button>
              </div>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Select CSV File
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
                  file ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => handleFileSelect(e?.target?.files?.[0])}
                  className="hidden"
                  disabled={isUploading}
                />
                
                {file ? (
                  <div className="space-y-2">
                    <Icon name="FileText" size={32} color="var(--color-primary)" className="mx-auto" />
                    <p className="font-medium text-foreground">{file?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file?.size / 1024)?.toFixed(1)} KB
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef?.current?.click()}
                      disabled={isUploading}
                    >
                      Change File
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Icon name="Upload" size={32} color="var(--color-muted-foreground)" className="mx-auto" />
                    <p className="font-medium text-foreground">Choose CSV file</p>
                    <p className="text-sm text-muted-foreground">
                      Click to browse or drag and drop
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef?.current?.click()}
                      disabled={isUploading}
                    >
                      Browse Files
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Importing customers...</span>
                  <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Validation Errors */}
            {validationErrors?.length > 0 && (
              <div className="bg-error/10 border border-error/20 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Icon name="AlertCircle" size={16} color="var(--color-error)" className="mt-0.5" />
                  <div>
                    <h4 className="font-medium text-error">Validation Errors</h4>
                    <ul className="text-sm text-error mt-1 space-y-1">
                      {validationErrors?.map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Preview Data */}
            {previewData?.length > 0 && (
              <div>
                <h3 className="font-body font-medium text-foreground mb-3">
                  Preview (First 5 rows)
                </h3>
                <div className="border border-border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-foreground">Name</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">Phone</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">Email</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">Tags</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewData?.map((row, index) => (
                          <tr key={index} className="border-t border-border">
                            <td className="px-3 py-2 text-foreground">{row?.name}</td>
                            <td className="px-3 py-2 text-foreground font-data">{row?.phone}</td>
                            <td className="px-3 py-2 text-muted-foreground">{row?.email}</td>
                            <td className="px-3 py-2 text-muted-foreground">{row?.tags}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-border">
            <div className="flex space-x-3">
              <Button
                variant="outline"
                fullWidth
                onClick={handleClose}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                fullWidth
                onClick={handleImport}
                disabled={!file || validationErrors?.length > 0 || isUploading}
                loading={isUploading}
                iconName="Upload"
                iconPosition="left"
              >
                Import Customers
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CSVImportModal;