import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { AlertCircleIcon, CheckIcon } from '../components/common/Icons';

// Reuse the same Context instance across Vite HMR reloads so mounted consumers never lose the provider
const CONTEXT_KEY = '__CMOPOL_TOAST_CONTEXT__';
const ToastContext =
  (typeof globalThis !== 'undefined' && globalThis[CONTEXT_KEY]) || createContext(null);
if (typeof globalThis !== 'undefined' && !globalThis[CONTEXT_KEY]) {
  globalThis[CONTEXT_KEY] = ToastContext;
}

const NOOP_TOAST = {
  showToast: () => {},
  dismissToast: () => {},
};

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
  return ctx || NOOP_TOAST;
};

export default ToastContext;
