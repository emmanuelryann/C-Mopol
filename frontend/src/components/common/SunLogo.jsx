import React from 'react';
import logoImg from '../../assets/logo.png';

/**
 * Brand Emblem Component — renders the official transparent C.mopol GH logo.
 */
export const SunLogo = ({ className = '', size = 'clamp(2.75rem, 5vw, 3.5rem)' }) => {
  return (
    <div
      className={`sun-logo-wrapper ${className}`}
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      aria-label="C.mopol GH Logo"
    >
      <img
        src={logoImg}
        alt="C.mopol GH Official Logo"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};

export default SunLogo;
