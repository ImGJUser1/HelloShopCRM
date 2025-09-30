import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';
import axios from 'axios';

const GlobalHeader = ({ searchEnabled = true, onSearchChange, searchValue: propSearchValue = '' }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [searchValue, setSearchValue] = useState(propSearchValue);
  const [isFocused, setIsFocused] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'New customer registered', read: false },
    { id: 2, message: 'Payment received', read: true },
  ]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [authError, setAuthError] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const updateOnline = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    return () => {
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
    };
  }, []);

  useEffect(() => {
    if (propSearchValue !== searchValue) {
      setSearchValue(propSearchValue);
    }
  }, [propSearchValue]);

  const handleSearchChange = e => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setSearchValue(val);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const statusClass = isOnline ? 'bg-green-500' : 'bg-red-600';

  const handleToggleNotif = () => setShowNotifPanel(s => !s);
  const markNotifRead = id => {
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleConnect = async () => {
    try {
      const res = await axios.post('/api/auth/whatsapp', {
        query: 'Connect to WhatsApp',
        language: 'en',
      });
      if (res.data.connected) {
        setConnected(true);
        setShowAuthPrompt(false);
        setAuthError('');
        setQrCode('');
      } else if (res.data.qrCode) {
        setQrCode(res.data.qrCode);
        setAuthError(t('auth.setup_required'));
      }
    } catch {
      setAuthError(t('auth.error'));
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-primary to-secondary shadow-md pt-[env(safe-area-inset-top)]">
      <div className="flex items-center justify-between h-14 px-4">
        {/* Logo */}
        <div
          onClick={() => navigate('/dashboard')}
          className="flex items-center cursor-pointer space-x-2"
          title="Dashboard"
        >
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
            <Icon name="ShoppingBag" size={20} color="#25D366" strokeWidth={2.5} />
          </div>
          <div className="text-white">
            <h1 className="text-lg font-semibold">HelloShop</h1>
            <p className="text-xs opacity-70">CRM</p>
          </div>
        </div>

        {/* Search Bar */}
        {searchEnabled && (
          <div className="flex-1 max-w-md mx-4">
            <div className={`relative transition-transform duration-200 ${isFocused ? 'scale-105' : ''}`}>
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Icon name="Search" size={16} color="#6B7280" />
              </div>
              <input
                type="search"
                placeholder={t('search.placeholder')}
                value={searchValue}
                onChange={handleSearchChange}
                disabled={!isOnline}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="w-full pl-10 pr-4 py-2 border border-white/20 rounded-lg bg-white bg-opacity-90 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white focus:bg-white transition"
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <span className={`w-2 h-2 rounded-full ${statusClass}`}></span>
            <span className="text-white opacity-70 text-xs hidden sm:inline">
              {isOnline ? t('status.online') : t('status.offline')}
            </span>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={handleToggleNotif}
              aria-label="Toggle notifications"
              className="p-2 rounded-lg bg-white bg-opacity-10 hover:bg-opacity-20 relative"
            >
              <Icon name="Bell" size={18} color="#fff" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 w-4 h-4 rounded-full bg-red-600 text-xs text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifPanel && (
              <div className="absolute right-0 mt-2 w-72 max-h-80 overflow-auto rounded bg-white shadow-lg z-50">
                <div className="p-2 border-b font-semibold">{t('notifications.title')}</div>
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">{t('notifications.empty')}</div>
                ) : (
                  notifications.map(({ id, message, read }) => (
                    <div
                      key={id}
                      className={`p-3 cursor-pointer border-b ${read ? 'bg-gray-100' : 'bg-gray-200'}`}
                      onClick={() => markNotifRead(id)}
                    >
                      {message}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Profile */}
          <button
            onClick={() => navigate('/settings')}
            aria-label="Profile"
            className="flex items-center space-x-2 p-1 rounded bg-white bg-opacity-10 hover:bg-opacity-20"
          >
            <div className="w-8 h-8 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
              <Icon name="User" size={16} color="#fff" />
            </div>
            <span className="hidden md:inline text-white font-medium">Admin</span>
          </button>
        </div>

        {/* WhatsApp Authorization Prompt */}
        {showAuthPrompt && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="max-w-sm w-full bg-white rounded-lg p-6 shadow-lg">
              <h2 className="text-xl font-semibold mb-4">{t('auth.title')}</h2>
              <p className="mb-4">{t('auth.prompt')}</p>
              {authError && <p className="text-red-600 mb-2">{authError}</p>}
              {qrCode && (
                <div className="mb-4 text-center">
                  <p className="text-gray-600 mb-2">{t('auth.setup_required')}</p>
                  <img src={qrCode} alt={t('auth.qr_alt')} className="mx-auto w-32 h-32" />
                  <a
                    href="https://www.whatsapp.com/business/api"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    {t('auth.setup_link')}
                  </a>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAuthPrompt(false)}>{t('auth.cancel')}</Button>
                {!qrCode && (
                  <Button onClick={handleConnect}>Connect</Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default GlobalHeader;
