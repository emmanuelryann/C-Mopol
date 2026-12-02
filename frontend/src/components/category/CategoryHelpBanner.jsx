import React, { useState } from 'react';
import { Icons } from '../home/HomeSVGs';

export const CategoryHelpBanner = ({ helpText = 'Our team is here to help you find the right accessory for your device.' }) => {
  const [chatOpened, setChatOpened] = useState(false);

  const handleChatClick = () => {
    setChatOpened(true);
    // WhatsApp helpline or chat trigger
    const phone = '+233598225284';
    const message = encodeURIComponent('Hello C-Mopol, I need help choosing the right accessory.');
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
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
