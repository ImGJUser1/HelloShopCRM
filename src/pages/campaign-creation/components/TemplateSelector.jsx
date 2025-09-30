import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';

const TemplateSelector = ({ selectedTemplate, onTemplateSelect, className = '' }) => {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  const templates = [
    {
      id: 'new-arrivals',
      nameKey: 'templates.newArrivals.name',
      categoryKey: 'templates.categories.productLaunch',
      thumbnail: 'https://images.pexels.com/photos/934070/pexels-photo-934070.jpeg?auto=compress&cs=tinysrgb&w=400',
      previewKey: 'templates.newArrivals.preview',
      fields: ['productName', 'price', 'discount'],
      color: '#FF6B6B'
    },
    {
      id: 'festival-offers',
      nameKey: 'templates.festivalOffers.name',
      categoryKey: 'templates.categories.seasonal',
      thumbnail: 'https://images.pexels.com/photos/1303081/pexels-photo-1303081.jpeg?auto=compress&cs=tinysrgb&w=400',
      previewKey: 'templates.festivalOffers.preview',
      fields: ['festivalName', 'discount', 'validTill'],
      color: '#4ECDC4'
    },
    {
      id: 'birthday-wishes',
      nameKey: 'templates.birthdayWishes.name',
      categoryKey: 'templates.categories.personal',
      thumbnail: 'https://images.pexels.com/photos/1729931/pexels-photo-1729931.jpeg?auto=compress&cs=tinysrgb&w=400',
      previewKey: 'templates.birthdayWishes.preview',
      fields: ['customerName', 'discount', 'specialOffer'],
      color: '#45B7D1'
    },
    {
      id: 'clearance-sale',
      nameKey: 'templates.clearanceSale.name',
      categoryKey: 'templates.categories.sales',
      thumbnail: 'https://images.pexels.com/photos/1488463/pexels-photo-1488463.jpeg?auto=compress&cs=tinysrgb&w=400',
      previewKey: 'templates.clearanceSale.preview',
      fields: ['discount', 'stockInfo', 'deadline'],
      color: '#96B6B1'
    }
  ];

  const nextTemplate = () => setCurrentIndex((prev) => (prev + 1) % templates.length);
  const prevTemplate = () => setCurrentIndex((prev) => (prev - 1 + templates.length) % templates.length);
  const selectTemplate = (template) => onTemplateSelect(template);

  return (
    <div className={`bg-card rounded-lg border border-border p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-heading font-semibold">{t('templates.chooseTemplate')}</h3>
        <div className="text-sm text-muted-foreground">
          {currentIndex + 1} / {templates.length}
        </div>
      </div>
      
      {/* Mobile Carousel */}
      <div className="lg:hidden relative overflow-hidden rounded-lg">
        <div
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {templates.map((template) => {
            const isSelected = selectedTemplate?.id === template.id;
            return (
              <div key={template.id} className="w-full flex-shrink-0 px-1 cursor-pointer" onClick={() => selectTemplate(template)}>
                <div className={`p-4 rounded-lg border-2 ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary'}`}>
                  <div className="flex items-start space-x-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <Image src={template.thumbnail} alt={t(template.nameKey)} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground truncate">{t(template.nameKey)}</h4>
                      <p className="text-sm text-muted-foreground">{t(template.categoryKey)}</p>
                      <div style={{ backgroundColor: template.color }} className="w-4 h-4 rounded-full mt-2"></div>
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                          <Icon name="Check" size={14} color="white" strokeWidth={2.5} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* Carousel nav */}
        <button onClick={prevTemplate} className="absolute left-2 top-1/2 -translate-y-1/2 bg-card p-2 rounded-full">
          <Icon name="ChevronLeft" size={16} />
        </button>
        <button onClick={nextTemplate} className="absolute right-2 top-1/2 -translate-y-1/2 bg-card p-2 rounded-full">
          <Icon name="ChevronRight" size={16} />
        </button>
        {/* Dots */}
        <div className="flex justify-center mt-4 space-x-2">
          {templates.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${currentIndex === i ? 'bg-primary' : 'bg-muted'}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Desktop Grid */}
      <div className="hidden lg:grid grid-cols-2 gap-4">
        {templates.map((template) => {
          const isSelected = selectedTemplate?.id === template.id;
          return (
            <div key={template.id} className={`p-4 rounded-lg border-2 cursor-pointer relative ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary'}`} onClick={() => selectTemplate(template)}>
              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                  <Image src={template.thumbnail} alt={t(template.nameKey)} />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-foreground truncate">{t(template.nameKey)}</h4>
                  <p className="text-sm text-muted-foreground">{t(template.categoryKey)}</p>
                  <div className="w-3 h-3 rounded-full mt-2" style={{ backgroundColor: template.color }}></div>
                </div>
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                      <Icon name="Check" size={12} color="white" strokeWidth={2.5} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TemplateSelector;
