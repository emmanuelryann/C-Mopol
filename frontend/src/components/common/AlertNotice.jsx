import React, { useEffect } from 'react';
import { AlertCircleIcon, CheckIcon } from './Icons';

export const AlertNotice = ({
  type = 'error',
  message,
  onClose,
  autoDismiss = true,
  duration = 4500,
}) => {
  useEffect(() => {
    if (!message || !onClose || !autoDismiss || duration <= 0) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, type, onClose, autoDismiss, duration]);

  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div className={`alert-notice-box alert-${type}`} role="alert">
      <span className="alert-icon-wrapper">
        {isSuccess ? <CheckIcon /> : <AlertCircleIcon />}
      </span>
      <div className="alert-message-text">{message}</div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="alert-close-btn"
          aria-label="Dismiss message"
        >
          &times;
        </button>
      )}
    </div>
  );
};

export default AlertNotice;
