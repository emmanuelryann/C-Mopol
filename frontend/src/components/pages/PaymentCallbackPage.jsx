import React, { useEffect, useState } from 'react';
import { Link } from '@reach/router';
import paymentService from '../../services/paymentService';
import { formatPrice } from '../../utils/formatPrice';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';

export const PaymentCallbackPage = () => {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [status, setStatus] = useState('verifying'); // 'verifying' | 'success' | 'error'
  const [message, setMessage] = useState('Verifying your payment with Paystack...');
  const [verifiedData, setVerifiedData] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const reference = params.get('reference') || params.get('trxref') || '';

    if (!reference.trim()) {
      setStatus('error');
      setMessage('No payment reference was found in the callback URL.');
      return;
    }

    let isMounted = true;
    paymentService
      .verifyPayment(reference.trim())
      .then((res) => {
        if (!isMounted) return;
        setStatus('success');
        setMessage(res?.message || 'Payment verified! Your order is now being processed.');
        setVerifiedData(res?.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setStatus('error');
        setMessage(err?.message || 'We could not verify this payment. Please check My Orders.');
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const order = verifiedData?.order;
  const payment = verifiedData?.payment;

  return (
    <div className="homepage-root">
      <TopUtilityBar />
      <div className="sticky-header-container">
        <MainHeader onToggleMobileNav={() => setIsMobileNavOpen(true)} />
        <CategoriesNav />
      </div>

      <main className="legal-page-main" style={{ maxWidth: '38rem' }}>
        <div className="legal-page-card" style={{ textAlign: 'center' }}>
          {status === 'verifying' && (
            <>
              <div style={{ fontSize: '2.25rem', marginBottom: '0.75rem' }}>⏳</div>
              <h1 className="legal-page-title" style={{ marginBottom: '0.5rem' }}>
                Verifying Payment
              </h1>
              <p className="legal-section-text" style={{ color: '#64748B' }}>
                {message}
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <div
                style={{
                  width: '3.5rem',
                  height: '3.5rem',
                  borderRadius: '50%',
                  backgroundColor: '#ECFDF5',
                  color: '#059669',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  marginBottom: '0.875rem',
                }}
              >
                ✓
              </div>
              <h1 className="legal-page-title" style={{ marginBottom: '0.5rem' }}>
                Payment Successful!
              </h1>
              <p className="legal-section-text" style={{ marginBottom: '1.5rem' }}>
                {message}
              </p>

              {(order || payment) && (
                <div
                  style={{
                    backgroundColor: '#F8FAFC',
                    border: '0.0625rem solid #E2E8F0',
                    borderRadius: '0.625rem',
                    padding: '1rem',
                    textAlign: 'left',
                    marginBottom: '1.5rem',
                    fontSize: '0.875rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  {order?.orderNumber && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span style={{ color: '#64748B' }}>Order Number</span>
                      <strong style={{ color: '#0B1B33' }}>{order.orderNumber}</strong>
                    </div>
                  )}
                  {payment?.amount !== undefined && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span style={{ color: '#64748B' }}>Amount Paid</span>
                      <strong style={{ color: '#0B1B33' }}>GH₵ {formatPrice(payment.amount)}</strong>
                    </div>
                  )}
                  {payment?.reference && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ color: '#64748B' }}>Reference</span>
                      <strong style={{ color: '#0B1B33', wordBreak: 'break-all' }}>{payment.reference}</strong>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/orders" className="account-btn-primary">
                  View My Orders
                </Link>
                <Link to="/" className="account-btn-secondary">
                  Continue Shopping
                </Link>
              </div>
            </>
          )}

          {status === 'error' && (
            <>
              <div
                style={{
                  width: '3.5rem',
                  height: '3.5rem',
                  borderRadius: '50%',
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  marginBottom: '0.875rem',
                }}
              >
                !
              </div>
              <h1 className="legal-page-title" style={{ marginBottom: '0.5rem' }}>
                Payment Verification Failed
              </h1>
              <p className="legal-section-text" style={{ marginBottom: '1.5rem', color: '#B91C1C' }}>
                {message}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/orders" className="account-btn-primary">
                  Check My Orders
                </Link>
                <Link to="/cart" className="account-btn-secondary">
                  Back to Cart
                </Link>
              </div>
            </>
          )}
        </div>
      </main>

      <HomeFooter />
      <MobileNavDrawer isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
    </div>
  );
};

export default PaymentCallbackPage;
