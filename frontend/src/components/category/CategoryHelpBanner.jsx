import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../home/HomeSVGs';

export const CategoryHelpBanner = ({ helpText = 'Our team is here to help you find the right accessory for your device.' }) => {
  const [chatOpened, setChatOpened] = useState(false);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    const resetChatState = () => {
      setChatOpened(false);
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resetChatState();
      }
    };

    window.addEventListener('focus', resetChatState);
    window.addEventListener('pageshow', resetChatState);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', resetChatState);
      window.removeEventListener('pageshow', resetChatState);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleChatClick = () => {
    setChatOpened(true);
    const phone = '+233548225284';
    const message = encodeURIComponent('Hello C-Mopol, I need help choosing the right accessory.');
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${message}`, '_blank', 'noopener,noreferrer');

    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      setChatOpened(false);
    }, 2000);
  };

  return (
    <div className="category-help-banner">
      <div className="help-banner-left">
        <div className="help-icon-circle">
          <Icons.Support size="1.375rem" color="#0B1B33" />
        </div>
        <div className="help-text-group">
          <h4 className="help-title">Need Help Choosing?</h4>
          <p className="help-desc">{helpText}</p>
        </div>
      </div>

      <div className="help-banner-right">
        <button
          type="button"
          className="help-chat-btn"
          onClick={handleChatClick}
          aria-label="Chat with support"
        >
          <Icons.Chat size="1rem" color="#0B1B33" />
          <span>{chatOpened ? 'Connecting...' : 'Chat with Us'}</span>
        </button>
      </div>
    </div>
  );
};
