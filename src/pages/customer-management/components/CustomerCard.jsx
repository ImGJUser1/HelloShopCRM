import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const CustomerCard = ({
  customer,
  isSelected,
  onSelect,
  onToggleExpand,
  isExpanded,
  onCall,
  onMessage,
  onCreatePaymentLink,
  onAddCreditEntry,
  onEditCustomer, // Added prop for editing customer
}) => {
  const [imageError, setImageError] = useState(false);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditDesc, setCreditDesc] = useState('');

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (date) =>
    new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(date));

  const getTagColor = (tag) => {
    switch (tag?.toLowerCase()) {
      case 'vip':
        return 'bg-warning text-warning-foreground';
      case 'regular':
        return 'bg-primary text-primary-foreground';
      case 'new':
        return 'bg-accent text-accent-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const handleAddCredit = () => {
    const amountNum = Number(creditAmount);
    if (!amountNum || amountNum <= 0) return;

    onAddCreditEntry({
      id: `credit_${Date.now()}`,
      date: new Date().toISOString(),
      amount: amountNum,
      description: creditDesc || 'Credit purchase',
      isPaid: false,
    });
    setCreditAmount('');
    setCreditDesc('');
  };

  return (
    <div className="bg-card border border-border rounded-lg shadow-card overflow-hidden">
      {/* Main Customer Row */}
      <div className="p-4">
        <div className="flex items-center space-x-3">
          {/* Selection Checkbox */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(customer.id);
            }}
            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors duration-200 ${
              isSelected ? 'bg-primary border-primary' : 'border-border hover:border-primary'
            }`}
          >
            {isSelected && (
              <Icon name="Check" size={12} color="var(--color-primary-foreground)" strokeWidth={3} />
            )}
          </button>

          {/* Customer Avatar */}
          <div className="relative">
            <div className="w-12 h-12 bg-muted rounded-full overflow-hidden flex items-center justify-center">
              {customer.avatar && !imageError ? (
                <Image
                  src={customer.avatar}
                  alt={customer.name}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <Icon name="User" size={20} color="var(--color-muted-foreground)" />
              )}
            </div>
            {customer.isOnline && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success border-2 border-card rounded-full animate-pulse" />
            )}
          </div>

          {/* Customer Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="font-body font-medium text-foreground truncate">{customer.name}</h3>
              {customer.tags?.map((tag) => (
                <span
                  key={tag}
                  className={`px-2 py-1 text-xs font-caption font-medium rounded-full ${getTagColor(tag)}`}
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground font-data">{customer.phone}</p>
            <div className="flex items-center space-x-4 mt-1">
              <span className="text-xs text-muted-foreground">
                Last: {formatDate(customer.lastPurchase)}
              </span>
              <span className="text-xs font-medium text-success">
                Total: {formatCurrency(customer.totalSpent)}
              </span>
            </div>
          </div>

          {/* Expand Button */}
          <button
            onClick={() => onToggleExpand(customer.id)}
            className={`p-2 rounded-lg transition-all duration-200 animate-scale ${
              isExpanded
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
            }`}
          >
            <Icon
              name={isExpanded ? 'ChevronUp' : 'ChevronDown'}
              size={16}
              color="currentColor"
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-border bg-muted/30">
          {/* Quick Actions */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                iconName="Phone"
                iconPosition="left"
                onClick={() => onCall(customer)}
                className="flex-1"
              >
                Call
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconName="MessageCircle"
                iconPosition="left"
                onClick={() => onMessage(customer)}
                className="flex-1"
              >
                Message
              </Button>
              <Button
                variant="default"
                size="sm"
                iconName="Link"
                iconPosition="left"
                onClick={() => onCreatePaymentLink(customer)}
                className="flex-1"
              >
                Pay Link
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="ml-2"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditCustomer(customer);
                }}
              >
                Edit
              </Button>
            </div>
          </div>

          {/* Purchase History */}
          <div className="p-4">
            <h4 className="font-body font-medium text-foreground mb-3 flex items-center">
              <Icon name="ShoppingBag" size={16} color="currentColor" className="mr-2" />
              Recent Purchases
            </h4>
            <div className="space-y-3">
              {customer.purchaseHistory?.slice(0, 3)?.map((purchase) => (
                <div key={purchase.id} className="flex items-center justify-between py-2">
                  <div className="flex-1">
                    <p className="text-sm font-body text-foreground">
                      {purchase.items.join(', ')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(purchase.date)} • Order #{purchase.orderId}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-success">
                      {formatCurrency(purchase.amount)}
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        purchase.status === 'paid'
                          ? 'bg-success/10 text-success'
                          : purchase.status === 'pending'
                          ? 'bg-warning/10 text-warning'
                          : 'bg-error/10 text-error'
                      }`}
                    >
                      {purchase.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {customer.purchaseHistory?.length > 3 && (
              <button className="text-sm text-primary hover:text-primary/80 font-medium mt-2">
                View all {customer.purchaseHistory.length} purchases
              </button>
            )}
          </div>

          {/* Credit Ledger Section */}
          {customer.creditEnabled && (
            <div className="p-4 border-t border-border bg-muted/50 rounded-b-lg">
              <h4 className="font-body font-medium text-foreground mb-3">Credit Ledger</h4>
              {customer.creditLedger?.length ? (
                <ul className="mb-4 max-h-40 overflow-y-auto space-y-2">
                  {customer.creditLedger.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex justify-between text-sm text-muted-foreground"
                    >
                      <div>{new Date(entry.date).toLocaleDateString()} - ₹{entry.amount}</div>
                      <div className={`${entry.isPaid ? 'text-success' : 'text-error'}`}>
                        {entry.description} - {entry.isPaid ? 'Paid' : 'Due'}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground mb-4">No credit entries yet.</p>
              )}

              {/* Add Credit Entry */}
              <div className="flex space-x-2">
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Amount (₹)"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  className="flex-grow border border-border rounded p-2"
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={creditDesc}
                  onChange={(e) => setCreditDesc(e.target.value)}
                  className="flex-grow border border-border rounded p-2"
                />
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleAddCredit}
                  disabled={!creditAmount || Number(creditAmount) <= 0}
                >
                  Add
                </Button>
              </div>
            </div>
          )}

          {/* Message Thread Preview */}
          {customer.lastMessage && (
            <div className="p-4 border-t border-border">
              <h4 className="font-body font-medium text-foreground mb-3 flex items-center">
                <Icon name="MessageSquare" size={16} color="currentColor" className="mr-2" />
                Last Message
              </h4>
              <div
                className={`p-3 rounded-lg max-w-xs ${
                  customer.lastMessage.type === 'sent'
                    ? 'bg-primary text-primary-foreground ml-auto'
                    : 'bg-card border border-border'
                }`}
              >
                <p className="text-sm">{customer.lastMessage.content}</p>
                <p
                  className={`text-xs mt-1 ${
                    customer.lastMessage.type === 'sent'
                      ? 'text-primary-foreground/70'
                      : 'text-muted-foreground'
                  }`}
                >
                  {formatDate(customer.lastMessage.timestamp)}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerCard;