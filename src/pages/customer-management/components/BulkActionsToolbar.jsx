import React, { useState } from 'react';

import Button from '../../../components/ui/Button';

const BulkActionsToolbar = ({ selectedCount, onExportCSV, onCreateCampaign, onDeleteSelected, onClearSelection }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      await onExportCSV();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-6 left-4 right-4 lg:left-64 lg:right-4 z-998">
      <div className="bg-card border border-border rounded-lg shadow-floating p-4">
        <div className="flex items-center justify-between">
          {/* Selection Info */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                <span className="text-sm font-data font-medium">{selectedCount}</span>
              </div>
              <span className="text-sm font-body text-foreground">
                {selectedCount === 1 ? 'customer' : 'customers'} selected
              </span>
            </div>
            
            <button
              onClick={onClearSelection}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              Clear selection
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Export CSV */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              loading={isExporting}
              iconName="Download"
              iconPosition="left"
              className="hidden sm:flex"
            >
              Export
            </Button>

            {/* Create Campaign */}
            <Button
              variant="secondary"
              size="sm"
              onClick={onCreateCampaign}
              iconName="Send"
              iconPosition="left"
            >
              Campaign
            </Button>

            {/* Delete Selected */}
            <Button
              variant="destructive"
              size="sm"
              onClick={onDeleteSelected}
              iconName="Trash2"
              iconPosition="left"
              className="hidden sm:flex"
            >
              Delete
            </Button>

            {/* Mobile More Actions */}
            <div className="sm:hidden">
              <Button
                variant="outline"
                size="sm"
                iconName="MoreVertical"
              >
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Actions Row */}
        <div className="sm:hidden mt-3 pt-3 border-t border-border">
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              loading={isExporting}
              iconName="Download"
              iconPosition="left"
              className="flex-1"
            >
              Export CSV
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={onDeleteSelected}
              iconName="Trash2"
              iconPosition="left"
              className="flex-1"
            >
              Delete
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkActionsToolbar;