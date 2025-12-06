import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import {
  isInstallPromptAvailable,
  showInstallPrompt,
  isPWAInstalled,
  setupInstallPrompt
} from '../lib/pwa';

export function InstallPWA() {
  const [showBanner, setShowBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    setupInstallPrompt();
    setIsInstalled(isPWAInstalled());

    const checkPrompt = setInterval(() => {
      if (isInstallPromptAvailable() && !isPWAInstalled()) {
        setShowBanner(true);
        clearInterval(checkPrompt);
      }
    }, 1000);

    return () => clearInterval(checkPrompt);
  }, []);

  const handleInstall = async () => {
    const accepted = await showInstallPrompt();
    if (accepted) {
      setShowBanner(false);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  useEffect(() => {
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
      if (daysSinceDismissed < 7) {
        setShowBanner(false);
        return;
      }
    }
  }, []);

  if (!showBanner || isInstalled) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: '#0a171a',
        color: '#efffa5',
        padding: '16px 24px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        zIndex: 1000,
        maxWidth: '90vw',
        width: '500px',
        border: '2px solid #00a8c2',
        animation: 'slideUp 0.3s ease-out'
      }}
    >
      <style>
        {`
          @keyframes slideUp {
            from {
              transform: translateX(-50%) translateY(100px);
              opacity: 0;
            }
            to {
              transform: translateX(-50%) translateY(0);
              opacity: 1;
            }
          }
        `}
      </style>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Download size={32} style={{ color: '#00a8c2', flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>
            Install BlockTest
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#ffffff' }}>
            Install our app for a better experience with offline access
          </p>
        </div>
        <button
          onClick={handleDismiss}
          style={{
            background: 'none',
            border: 'none',
            color: '#ffffff',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center'
          }}
          aria-label="Dismiss install prompt"
        >
          <X size={20} />
        </button>
      </div>
      <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
        <button
          onClick={handleInstall}
          style={{
            backgroundColor: '#00a8c2',
            color: '#ffffff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px',
            flex: 1
          }}
        >
          Install
        </button>
        <button
          onClick={handleDismiss}
          style={{
            backgroundColor: 'transparent',
            color: '#ffffff',
            border: '1px solid #ffffff',
            padding: '10px 20px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          Not Now
        </button>
      </div>
    </div>
  );
}
