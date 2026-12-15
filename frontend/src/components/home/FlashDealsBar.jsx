import React, { useState, useEffect } from 'react';
import { Link } from '@reach/router';
import { Icons } from './HomeSVGs';
import catAudioImg from '../../assets/images/cat-audio.png';

export const FlashDealsBar = () => {
  // Initial countdown values matching screenshot: 03 Days, 15 Hrs, 42 Mins, 18 Secs
  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 15,
    minutes: 42,
    seconds: 18,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num) => String(num).padStart(2, '0');

  return (
    <section className="flash-deals-section" aria-label="Flash Deals Countdown">
      <div className="flash-deals-bar">
        {/* Left: Badge & Title */}
        <div className="flash-deals-left">
          <div className="flash-deals-icon-badge">
            <Icons.Lightning size="1.375rem" color="#0B1B33" />
          </div>
          <div className="flash-deals-title-wrap">
            <h2 className="flash-deals-heading">FLASH DEALS</h2>
            <p className="flash-deals-sub">Limited time offers. Don't miss out!</p>
          </div>
        </div>

        {/* Center: Countdown Timer Boxes with Labels Below */}
        <div className="flash-deals-timer-wrap">
          <div className="timer-col">
            <div className="timer-box notranslate" translate="no">
              <span className="timer-digits">{formatNumber(timeLeft.days)}</span>
            </div>
            <span className="timer-unit">Days</span>
          </div>

          <div className="timer-col">
            <div className="timer-box notranslate" translate="no">
              <span className="timer-digits">{formatNumber(timeLeft.hours)}</span>
            </div>
            <span className="timer-unit">Hrs</span>
          </div>

          <div className="timer-col">
            <div className="timer-box notranslate" translate="no">
              <span className="timer-digits">{formatNumber(timeLeft.minutes)}</span>
            </div>
            <span className="timer-unit">Mins</span>
          </div>

          <div className="timer-col">
            <div className="timer-box notranslate" translate="no">
              <span className="timer-digits">{formatNumber(timeLeft.seconds)}</span>
            </div>
            <span className="timer-unit">Secs</span>
          </div>
        </div>

        {/* Right: View All Deals Link & Mini Visual */}
        <div className="flash-deals-right">
          <Link to="/deals" className="flash-deals-all-link">
            <span>View All Deals</span>
            <span className="flash-arrow">→</span>
          </Link>
          <div className="flash-deals-mini-preview">
            <img
              src={catAudioImg}
              alt="Featured Audio Deals"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
