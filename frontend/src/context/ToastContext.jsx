import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { AlertCircleIcon, CheckIcon } from '../components/common/Icons';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const dismissToast = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 2500) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);

      if (duration > 0) {
        timersRef.current[id] = setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast],
  );

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((timerId) => clearTimeout(timerId));
      timersRef.current = {};
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {toasts.length > 0 && (
        <div className="global-toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => {
            const isSuccess = toast.type === 'success';
            return (
              <div
                key={toast.id}
                className={`alert-notice-box alert-${toast.type} global-toast-item`}
                role="alert"
              >
                <span className="alert-icon-wrapper">
                  {isSuccess ? <CheckIcon /> : <AlertCircleIcon />}
                </span>
                <div className="alert-message-text">{toast.message}</div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="alert-close-btn"
                  aria-label="Dismiss notification"
                >
                  &times;
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};

export default ToastContext;
