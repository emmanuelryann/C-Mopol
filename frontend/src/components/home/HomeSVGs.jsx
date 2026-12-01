import React from 'react';

/**
 * High-fidelity vector assets matching the C-Mopol aesthetic in the design screenshot.
 * Scalable, responsive, crisp across all screens, zero external image latency.
 * STRICT RESPONSIVE UNITS: ZERO PX USED.
 */

// C-Mopol GH Logo
export const LogoBrand = ({ className = '', size = '2.5rem' }) => (
  <div className={`c-mopol-logo-container ${className}`} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
      {/* Outer Circle Ring */}
      <circle cx="32" cy="32" r="30" fill="#07172E" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Top golden crescent glow */}
      <path d="M12 28C14 16 23 8 36 9C44 9.5 50 15 52 23" stroke="#F57C00" strokeWidth="3.5" strokeLinecap="round" />
      {/* Stylized Interlocking C and M with golden and cyan accents */}
      <path d="M22 44V22C22 19 25 17 28 19L36 32L44 19C47 17 50 19 50 22V44" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Dynamic cyan swoosh */}
      <path d="M16 38C20 46 29 50 38 48C46 46 51 40 52 34" stroke="#00C2CB" strokeWidth="3" strokeLinecap="round" />
      <circle cx="36" cy="32" r="3" fill="#F57C00" />
    </svg>
    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
        <span style={{ fontSize: 'clamp(1.25rem, 1.8vw, 1.5rem)', fontWeight: 800, color: '#0B1B33', letterSpacing: '-0.02rem' }}>C.mopol</span>
        <span style={{ fontSize: 'clamp(1.25rem, 1.8vw, 1.5rem)', fontWeight: 900, color: '#F57C00', letterSpacing: '-0.01rem' }}>GH</span>
      </div>
      <span style={{ fontSize: 'clamp(0.4375rem, 0.6vw, 0.5rem)', fontWeight: 700, color: '#64748B', letterSpacing: '0.08rem', textTransform: 'uppercase', marginTop: '0.125rem' }}>
        — THE MOBILE ACCESSORY HUB —
      </span>
    </div>
  </div>
);

// Hero Gadget Cluster Artwork
export const HeroGadgetArtwork = () => (
  <svg viewBox="0 0 540 380" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto', maxHeight: '100%' }}>
    <defs>
      {/* Glowing Orange Arc */}
      <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F57C00" stopOpacity="0.8" />
        <stop offset="60%" stopColor="#FFA000" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#0B254A" stopOpacity="0" />
      </radialGradient>
      {/* Metallic Gradient */}
      <linearGradient id="metallicHeadset" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="45%" stopColor="#0F172A" />
        <stop offset="70%" stopColor="#334155" />
        <stop offset="100%" stopColor="#020617" />
      </linearGradient>
      {/* Gold Ring Accent */}
      <linearGradient id="goldAccent" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      {/* White Plastic Charger */}
      <linearGradient id="chargerBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="80%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#E2E8F0" />
      </linearGradient>
      {/* Drop Shadow Filter */}
      <filter id="shadowHeavy" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#000000" floodOpacity="0.4" />
      </filter>
    </defs>

    {/* Glowing Background Ring */}
    <circle cx="280" cy="190" r="145" fill="none" stroke="url(#goldAccent)" strokeWidth="6" opacity="0.9" />
    <circle cx="280" cy="190" r="160" fill="url(#goldGlow)" />

    {/* Leaning Smartphone in Background */}
    <g transform="translate(360, 70) rotate(12)" filter="url(#shadowHeavy)">
      <rect x="0" y="0" width="110" height="210" rx="18" fill="#0B132B" stroke="#475569" strokeWidth="2" />
      <rect x="5" y="5" width="100" height="200" rx="14" fill="#0F172A" />
      {/* Screen wallpaper reflection */}
      <path d="M5 25C25 55 50 140 105 180V195C105 198 102 201 99 201H15C9 201 5 197 5 191V25Z" fill="url(#goldGlow)" opacity="0.35" />
      {/* Camera bump */}
      <rect x="12" y="15" width="28" height="42" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1" />
      <circle cx="26" cy="27" r="6" fill="#020617" stroke="#64748B" strokeWidth="1" />
      <circle cx="26" cy="45" r="6" fill="#020617" stroke="#64748B" strokeWidth="1" />
    </g>

    {/* Braided Cable Coil */}
    <g transform="translate(350, 240)">
      <ellipse cx="40" cy="50" rx="75" ry="32" fill="none" stroke="#2563EB" strokeWidth="8" strokeDasharray="4 2" opacity="0.7" />
      <ellipse cx="38" cy="46" rx="70" ry="28" fill="none" stroke="#1D4ED8" strokeWidth="7" strokeDasharray="3 2" />
      <ellipse cx="36" cy="42" rx="65" ry="25" fill="none" stroke="#3B82F6" strokeWidth="6" strokeDasharray="2 1" />
    </g>

    {/* Over-Ear Wireless Headphones */}
    <g transform="translate(230, 60)" filter="url(#shadowHeavy)">
      {/* Headband */}
      <path d="M45 110C45 45 90 15 160 15C230 15 275 45 275 110" fill="none" stroke="url(#metallicHeadset)" strokeWidth="18" strokeLinecap="round" />
      <path d="M55 105C55 52 95 24 160 24C225 24 265 52 265 105" fill="none" stroke="url(#goldAccent)" strokeWidth="2.5" />
      {/* Left Earcup */}
      <g transform="translate(35, 95)">
        <ellipse cx="28" cy="65" rx="30" ry="46" fill="url(#metallicHeadset)" />
        <ellipse cx="28" cy="65" rx="23" ry="38" fill="#020617" stroke="url(#goldAccent)" strokeWidth="2" />
        <circle cx="28" cy="65" r="12" fill="url(#metallicHeadset)" stroke="#334155" strokeWidth="1.5" />
      </g>
      {/* Right Earcup */}
      <g transform="translate(225, 95)">
        <ellipse cx="28" cy="65" rx="30" ry="46" fill="url(#metallicHeadset)" />
        <ellipse cx="28" cy="65" rx="23" ry="38" fill="#020617" stroke="url(#goldAccent)" strokeWidth="2" />
        <circle cx="28" cy="65" r="12" fill="url(#metallicHeadset)" stroke="#334155" strokeWidth="1.5" />
      </g>
    </g>

    {/* White Wireless Earbuds in Charging Case */}
    <g transform="translate(195, 220)" filter="url(#shadowHeavy)">
      <rect x="0" y="15" width="85" height="75" rx="22" fill="url(#chargerBody)" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Open Lid line */}
      <path d="M0 45C25 48 60 48 85 45" stroke="#CBD5E1" strokeWidth="1.5" />
      {/* Earbud stems showing */}
      <circle cx="32" cy="28" r="9" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1" />
      <circle cx="53" cy="28" r="9" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1" />
      {/* Status LED */}
      <circle cx="42.5" cy="58" r="2.5" fill="#10B981" />
    </g>

    {/* Compact Fast Wall Charger */}
    <g transform="translate(290, 260)" filter="url(#shadowHeavy)">
      <rect x="0" y="0" width="70" height="60" rx="14" fill="url(#chargerBody)" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* USB-C Port */}
      <rect x="22" y="24" width="26" height="12" rx="5" fill="#0F172A" stroke="#F57C00" strokeWidth="1" />
      {/* Metal Power Prongs */}
      <rect x="68" y="16" width="18" height="6" rx="2" fill="#94A3B8" />
      <rect x="68" y="38" width="18" height="6" rx="2" fill="#94A3B8" />
      {/* 20W PD branding print */}
      <text x="14" y="52" fill="#94A3B8" fontSize="8" fontWeight="bold" fontFamily="sans-serif">20W PD</text>
    </g>
  </svg>
);

// Category Thumbnail Icons
export const CategoryIcons = {
  Charging: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="10" y="12" width="28" height="26" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2.5" />
      <rect x="18" y="20" width="12" height="6" rx="2" fill="#F57C00" />
      <line x1="18" y1="5" x2="18" y2="12" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="30" y1="5" x2="30" y2="12" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  Audio: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path d="M10 26C10 16 16 9 24 9C32 9 38 16 38 26" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
      <rect x="7" y="24" width="8" height="15" rx="4" fill="#F57C00" stroke="#0F172A" strokeWidth="2" />
      <rect x="33" y="24" width="8" height="15" rx="4" fill="#F57C00" stroke="#0F172A" strokeWidth="2" />
    </svg>
  ),
  Cables: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path d="M14 12V24C14 29.5 18.5 34 24 34C29.5 34 34 29.5 34 24V12" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
      <rect x="11" y="6" width="6" height="8" rx="1.5" fill="#F57C00" stroke="#0F172A" strokeWidth="1.5" />
      <rect x="31" y="6" width="6" height="8" rx="1.5" fill="#F57C00" stroke="#0F172A" strokeWidth="1.5" />
    </svg>
  ),
  PowerBanks: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="14" y="8" width="20" height="32" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="2" />
      <circle cx="24" cy="14" r="2" fill="#F57C00" />
      <rect x="18" y="32" width="12" height="3" rx="1" fill="#38BDF8" />
    </svg>
  ),
  Storage: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="16" y="16" width="16" height="24" rx="3" fill="#0F172A" stroke="#475569" strokeWidth="2" />
      <rect x="19" y="8" width="10" height="8" rx="1" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.5" />
      <line x1="22" y1="11" x2="22" y2="13" stroke="#0F172A" strokeWidth="1.5" />
      <line x1="26" y1="11" x2="26" y2="13" stroke="#0F172A" strokeWidth="1.5" />
    </svg>
  ),
  Gaming: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path d="M10 20C10 16 14 13 24 13C34 13 38 16 38 20L40 31C40.5 34 38 36 35 34L30 30H18L13 34C10 36 7.5 34 8 31L10 20Z" fill="#0F172A" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 20V26M13 23H19" stroke="#F57C00" strokeWidth="2" strokeLinecap="round" />
      <circle cx="31" cy="21" r="1.5" fill="#38BDF8" />
      <circle cx="34" cy="24" r="1.5" fill="#38BDF8" />
    </svg>
  ),
  WearableTech: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="19" y="4" width="10" height="40" rx="3" fill="#475569" />
      <rect x="14" y="13" width="20" height="22" rx="5" fill="#0F172A" stroke="#00C2CB" strokeWidth="2" />
      <circle cx="24" cy="24" r="5" fill="none" stroke="#F57C00" strokeWidth="2" strokeDasharray="3 2" />
    </svg>
  ),
  Networking: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="8" y="28" width="32" height="12" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="2" />
      <line x1="14" y1="12" x2="14" y2="28" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="24" y1="8" x2="24" y2="28" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="34" y1="12" x2="34" y2="28" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="14" cy="34" r="1.5" fill="#10B981" />
      <circle cx="20" cy="34" r="1.5" fill="#10B981" />
      <circle cx="26" cy="34" r="1.5" fill="#10B981" />
    </svg>
  ),
  More: () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <circle cx="14" cy="24" r="3" fill="#64748B" />
      <circle cx="24" cy="24" r="3" fill="#64748B" />
      <circle cx="34" cy="24" r="3" fill="#64748B" />
    </svg>
  ),
};

// Best Seller Product Graphic Representations
export const ProductThumbnails = {
  AirPodsPro: () => (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="45" y="40" width="110" height="90" rx="32" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
      <path d="M45 75C80 80 120 80 155 75" stroke="#CBD5E1" strokeWidth="2" />
      <ellipse cx="75" cy="55" rx="14" ry="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <ellipse cx="125" cy="55" rx="14" ry="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="100" cy="98" r="3" fill="#10B981" />
    </svg>
  ),
  FastCharger: () => (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="65" y="45" width="70" height="80" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <rect x="85" y="110" width="30" height="8" rx="3" fill="#0F172A" stroke="#F57C00" strokeWidth="1" />
      <rect x="80" y="20" width="10" height="25" rx="2" fill="#94A3B8" />
      <rect x="110" y="20" width="10" height="25" rx="2" fill="#94A3B8" />
    </svg>
  ),
  TypeCCable: () => (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <circle cx="100" cy="80" r="45" fill="none" stroke="#0F172A" strokeWidth="10" strokeDasharray="6 2" />
      <circle cx="100" cy="80" r="36" fill="none" stroke="#1E293B" strokeWidth="8" />
      <rect x="75" y="115" width="22" height="12" rx="3" fill="#64748B" stroke="#0F172A" strokeWidth="2" />
      <rect x="105" y="115" width="22" height="12" rx="3" fill="#64748B" stroke="#0F172A" strokeWidth="2" />
    </svg>
  ),
  PowerBank: () => (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect x="65" y="25" width="70" height="115" rx="12" fill="#111827" stroke="#374151" strokeWidth="2" />
      <circle cx="78" cy="40" r="3" fill="#F57C00" />
      <rect x="90" y="38" width="35" height="4" rx="2" fill="#38BDF8" />
      <rect x="80" y="130" width="40" height="4" rx="1" fill="#4B5563" />
    </svg>
  ),
  Headphones: () => (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path d="M55 90C55 50 75 25 100 25C125 25 145 50 145 90" fill="none" stroke="#0F172A" strokeWidth="12" strokeLinecap="round" />
      <rect x="42" y="80" width="24" height="42" rx="10" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <rect x="134" y="80" width="24" height="42" rx="10" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <circle cx="54" cy="101" r="6" fill="#F57C00" />
      <circle cx="146" cy="101" r="6" fill="#F57C00" />
    </svg>
  ),
  CarCharger: () => (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path d="M70 70C70 55 80 45 100 45C120 45 130 55 130 70L122 120H78L70 70Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <rect x="88" y="120" width="24" height="15" rx="3" fill="#94A3B8" />
      <rect x="84" y="60" width="32" height="8" rx="2" fill="#00C2CB" />
      <rect x="84" y="75" width="32" height="8" rx="2" fill="#F57C00" />
    </svg>
  ),
};

// Promotional Banners Graphics (Matching the 3 cards in the screenshot)
export const PromoArtworks = {
  Gaming: () => (
    <svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      {/* Game Controller */}
      <g transform="translate(10, 20)">
        <path d="M15 25C15 15 25 10 45 10C65 10 75 15 75 25L80 55C82 65 74 70 66 65L55 58H35L24 65C16 70 8 65 10 55L15 25Z" fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <circle cx="30" cy="35" r="7" fill="#0F172A" />
        <circle cx="60" cy="35" r="7" fill="#0F172A" />
        <circle cx="30" cy="35" r="4" fill="#F57C00" />
        <circle cx="60" cy="35" r="4" fill="#38BDF8" />
      </g>
      {/* Headset in background */}
      <g transform="translate(70, 5)">
        <path d="M20 50C20 20 40 10 65 10C90 10 110 20 110 50" fill="none" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
        <rect x="15" y="45" width="14" height="26" rx="6" fill="#334155" />
        <rect x="100" y="45" width="14" height="26" rx="6" fill="#334155" />
        <path d="M22 65C25 80 40 85 55 85" stroke="#F57C00" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  ),
  StayCharged: () => (
    <svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      {/* Leaning Power Bank with Cyan Cable Glow */}
      <g transform="translate(25, 10)">
        <rect x="10" y="10" width="45" height="90" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" transform="rotate(-8 10 10)" />
        <circle cx="32" cy="25" r="3" fill="#38BDF8" />
      </g>
      {/* White Power Adapter & Fast Charger */}
      <g transform="translate(85, 45)">
        <rect x="0" y="0" width="50" height="50" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="15" y="20" width="20" height="10" rx="3" fill="#0F172A" stroke="#F57C00" strokeWidth="1" />
        <rect x="45" y="12" width="12" height="6" rx="1" fill="#94A3B8" />
        <rect x="45" y="32" width="12" height="6" rx="1" fill="#94A3B8" />
      </g>
    </svg>
  ),
  AudioEssentials: () => (
    <svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      {/* Sleek Black Wireless Earbuds & Case */}
      <g transform="translate(35, 25)">
        <rect x="15" y="20" width="70" height="65" rx="20" fill="#0F172A" stroke="#334155" strokeWidth="2" />
        <path d="M15 45C35 48 65 48 85 45" stroke="#475569" strokeWidth="2" />
        <circle cx="50" cy="65" r="2.5" fill="#38BDF8" />
        {/* Dual Earbuds standing */}
        <g transform="translate(25, 0)">
          <ellipse cx="12" cy="12" rx="7" ry="9" fill="#1E293B" stroke="#00C2CB" strokeWidth="1.5" />
          <rect x="9" y="18" width="6" height="18" rx="2" fill="#1E293B" />
        </g>
        <g transform="translate(50, 0)">
          <ellipse cx="12" cy="12" rx="7" ry="9" fill="#1E293B" stroke="#00C2CB" strokeWidth="1.5" />
          <rect x="9" y="18" width="6" height="18" rx="2" fill="#1E293B" />
        </g>
      </g>
    </svg>
  ),
};

// UI Icons
export const Icons = {
  Truck: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13"></rect>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
      <circle cx="5.5" cy="18.5" r="2.5"></circle>
      <circle cx="18.5" cy="18.5" r="2.5"></circle>
    </svg>
  ),
  Shield: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      <polyline points="9 12 11 14 15 10"></polyline>
    </svg>
  ),
  Card: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2"></rect>
      <line x1="2" y1="10" x2="22" y2="10"></line>
    </svg>
  ),
  Rider: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18.5" cy="17.5" r="3.5"></circle>
      <circle cx="5.5" cy="17.5" r="3.5"></circle>
      <circle cx="15" cy="5" r="2"></circle>
      <path d="M12 17.5V14l-3-3 4-3 2 3h4"></path>
    </svg>
  ),
  Returns: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10"></polyline>
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
    </svg>
  ),
  Phone: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
    </svg>
  ),
  Search: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  ),
  Account: ({ size = '1.375rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  UserPlus: ({ size = '1.375rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="8.5" cy="7" r="4"></circle>
      <line x1="20" y1="8" x2="20" y2="14"></line>
      <line x1="23" y1="11" x2="17" y2="11"></line>
    </svg>
  ),
  Cart: ({ size = '1.375rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1"></circle>
      <circle cx="20" cy="21" r="1"></circle>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
    </svg>
  ),
  Heart: ({ size = '1.125rem', filled = false, color = '#64748B' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#EF4444' : 'none'} stroke={filled ? '#EF4444' : color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  ),
  Star: ({ size = '0.875rem', color = '#F59E0B' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  ),
  Lightning: ({ size = '1.25rem', color = '#FFFFFF' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
  ),
  ChevronDown: ({ size = '0.875rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  ),
  Menu: ({ size = '1.375rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12"></line>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  ),
  Close: ({ size = '1.375rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  Grid: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"></rect>
      <rect x="14" y="3" width="7" height="7"></rect>
      <rect x="14" y="14" width="7" height="7"></rect>
      <rect x="3" y="14" width="7" height="7"></rect>
    </svg>
  ),
  List: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6"></line>
      <line x1="8" y1="12" x2="21" y2="12"></line>
      <line x1="8" y1="18" x2="21" y2="18"></line>
      <line x1="3" y1="6" x2="3.01" y2="6"></line>
      <line x1="3" y1="12" x2="3.01" y2="12"></line>
      <line x1="3" y1="18" x2="3.01" y2="18"></line>
    </svg>
  ),
  Chat: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
    </svg>
  ),
  Support: ({ size = '1.25rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
    </svg>
  ),
  ANC: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="4" />
      <line x1="7" y1="12" x2="7" y2="12.01" strokeWidth="3" />
      <line x1="11" y1="9" x2="11" y2="15" />
      <line x1="13" y1="7" x2="13" y2="17" />
      <line x1="17" y1="12" x2="17" y2="12.01" strokeWidth="3" />
    </svg>
  ),
  Battery: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="16" height="10" rx="2" ry="2"></rect>
      <line x1="22" y1="11" x2="22" y2="13"></line>
      <line x1="6" y1="11" x2="6" y2="13"></line>
      <line x1="10" y1="10" x2="10" y2="14"></line>
    </svg>
  ),
  WaterDrop: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
    </svg>
  ),
  Checkmark: ({ size = '1rem', color = '#0284C7' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  ),
  Play: ({ size = '1.125rem', color = '#FFFFFF' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1">
      <polygon points="5 3 19 12 5 21 5 3"></polygon>
    </svg>
  ),
  Clock: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  ),
  ChevronLeft: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
  ),
  ChevronRight: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
  ),
  Trash: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  ),
  Lock: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  ),
  Store: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
      <polyline points="9 22 9 12 15 12 15 22"></polyline>
    </svg>
  ),
  PickupPin: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  ),
  Settings: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  ),
  LogOut: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  ),
  Package: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  ),
  Globe: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="2" y1="12" x2="22" y2="12"></line>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
  ),
  Bell: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
    </svg>
  ),
  Mail: ({ size = '1.125rem', color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
      <polyline points="22,6 12,13 2,6"></polyline>
    </svg>
  ),
};
