import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const DashboardCard = ({ 
  title, 
  description, 
  icon, 
  iconColor = 'var(--color-primary)', 
  badge = null, 
  route, 
  stats = null,
  className = '' 
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    if (route) {
      navigate(route);
    }
  };

  return (
    <div 
      className={`bg-card rounded-lg p-6 shadow-card hover:shadow-floating transition-all duration-300 animate-scale cursor-pointer ${className}`}
      onClick={handleCardClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon name={icon} size={24} color={iconColor} strokeWidth={2} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-heading font-semibold text-foreground">{title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          </div>
        </div>
        
        {badge && (
          <div className="flex items-center space-x-2">
            <span className="bg-primary text-primary-foreground text-xs font-data font-medium px-2 py-1 rounded-full">
              {badge}
            </span>
          </div>
        )}
      </div>
      {stats && (
        <div className="space-y-3">
          {stats?.map((stat, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{stat?.label}</span>
              <span className={`text-sm font-medium ${stat?.color || 'text-foreground'}`}>
                {stat?.value}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-4 pt-4 border-t border-border">
        <Button 
          variant="ghost" 
          size="sm" 
          iconName="ArrowRight" 
          iconPosition="right"
          className="w-full justify-between"
        >
          View Details
        </Button>
      </div>
    </div>
  );
};

export default DashboardCard;