/**
 * Product Details Data
 * High-resolution online image galleries, technical specifications,
 * color options, and customer reviews.
 */

export const DEFAULT_PRODUCT = {
  id: 'oraimo-freepods-4',
  slug: 'oraimo-freepods-4',
  name: 'Oraimo FreePods 4',
  tag: 'Best Seller',
  brand: 'oraimo',
  category: 'Audio',
  subcategory: 'Earphones',
  subtitle: 'True Wireless Earbuds',
  price: 320,
  originalPrice: 420,
  discount: 'Save 24%',
  rating: 4.7,
  reviewsCount: 124,
  stockStatus: 'In stock',
  shippingText: 'Ships in 1-2 days',

  keyFeatures: [
    { id: 'anc', label: 'Active Noise Cancellation', icon: 'ANC' },
    { id: 'battery', label: 'Up to 32H Playtime', icon: 'Battery' },
    { id: 'water', label: 'IPX5 Water Resistant', icon: 'WaterDrop' },
  ],

  colors: [
    { id: 'black', name: 'Black', hex: '#111827', border: '#374151' },
    { id: 'white', name: 'White', hex: '#F3F4F6', border: '#D1D5DB' },
    { id: 'sage', name: 'Sage Green', hex: '#A3B899', border: '#8A9F80' },
    { id: 'lavender', name: 'Lavender', hex: '#B39DDB', border: '#9E86C6' },
  ],

  // Real online images matching the product photos
  gallery: [
    {
      id: 'img-1',
      title: 'Main Case Open',
      url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=200&q=80',
      isVideo: false,
    },
    {
      id: 'img-2',
      title: 'Dual Earbuds',
      url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=200&q=80',
      isVideo: false,
    },
    {
      id: 'img-3',
      title: 'Ergonomic Stems',
      url: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?auto=format&fit=crop&w=800&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?auto=format&fit=crop&w=200&q=80',
      isVideo: false,
    },
    {
      id: 'img-4',
      title: 'Closed Case',
      url: 'https://images.unsplash.com/photo-1598331668826-20cecc596b86?auto=format&fit=crop&w=800&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1598331668826-20cecc596b86?auto=format&fit=crop&w=200&q=80',
      isVideo: false,
    },
    {
      id: 'img-5',
      title: 'Product Video',
      url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80',
      isVideo: true,
    },
  ],

  highlights: [
    'Premium sound with deep bass',
    'Long battery life (up to 32 hours)',
    'Comfortable, secure fit',
    'Compatible with iOS & Android',
  ],

  description: {
    overview:
      'The Oraimo FreePods 4 combines proactive active noise cancellation with the renowned Oraimo HavyBass™ low-frequency enhancement algorithm. Whether you are commuting through bustling Accra traffic, working in an open office, or exercising, you get undisturbed, high-fidelity sound.',
    features: [
      {
        title: 'Up to 30dB Active Noise Cancellation',
        text: 'Advanced internal microphones continuously analyze and counteract ambient sounds for private listening.',
      },
      {
        title: 'Transparency Mode',
        text: 'Switch seamlessly to Transparency Mode to hear airport announcements, traffic, or have a quick conversation without taking out the earbuds.',
      },
      {
        title: '4-Mic ENC for Crystal Clear Calls',
        text: 'Dual beamforming microphones in each earbud isolate human voice frequencies and eliminate ambient wind and traffic noise.',
      },
      {
        title: 'Oraimo Sound App Support',
        text: 'Customize touch controls, tweak equalizer presets (Heavy Bass, Rock, Vocal, Pop), and locate your earbuds with the "Find My Earbuds" chime feature.',
      },
    ],
    inTheBox: [
      'Oraimo FreePods 4 Earbuds (Left & Right)',
      'Smart Wireless Charging Case',
      '3 Pairs of Silicone Ear Tips (S, M, L)',
      'High-Speed USB Type-C Charging Cable',
      'Quick Start Guide & Warranty Card',
    ],
  },

  specifications: [
    { label: 'Bluetooth Version', value: 'Bluetooth 5.2' },
    { label: 'Wireless Range', value: '10m (33ft)' },
    { label: 'Driver Unit', value: '10mm Dynamic Bass Drivers' },
    { label: 'Battery Life (ANC On)', value: '7 Hours (Earbuds) + 25 Hours (Case) = 32 Hours Total' },
    { label: 'Battery Life (ANC Off)', value: '8.5 Hours (Earbuds) + 27 Hours (Case) = 35.5 Hours Total' },
    { label: 'Fast Charge', value: '10 mins charge = 170 mins playtime' },
    { label: 'Water & Sweat Resistance', value: 'IPX5 Waterproof Rating' },
    { label: 'Microphones', value: '4 Environmental Noise Canceling Microphones' },
    { label: 'Charging Interface', value: 'Type-C USB' },
    { label: 'App Compatibility', value: 'Oraimo Sound App (iOS & Android)' },
    { label: 'Warranty', value: '12 Months Official Ghana Warranty' },
  ],

  reviews: [
    {
      id: 'rev-1',
      author: 'Kofi Mensah',
      location: 'Accra, Ghana',
      rating: 5,
      date: '2 days ago',
      title: 'Incredible bass and noise cancellation!',
      comment:
        'The ANC is surprisingly effective on the trotro and in busy markets. The bass is punchy without distorting vocals. Best purchase I made this month.',
      verified: true,
    },
    {
      id: 'rev-2',
      author: 'Akosua Darko',
      location: 'Kumasi, Ghana',
      rating: 5,
      date: '1 week ago',
      title: 'Battery lasts for days',
      comment:
        'I only charge the case once a week despite using them every workday. Call quality is very clear even outside.',
      verified: true,
    },
    {
      id: 'rev-3',
      author: 'Emmanuel Osei',
      location: 'Tema, Ghana',
      rating: 4,
      date: '2 weeks ago',
      title: 'Great value for money',
      comment:
        'Comfortable fit in the ears and connects instantly to my iPhone. Fast delivery by C-Mopol riders in Tema!',
      verified: true,
    },
  ],
};

// Helper to look up product or return default matching screenshot
export const getProductDetails = (productId) => {
  if (!productId || productId === 'oraimo-freepods-4' || productId === 'au-5' || productId === 'prod-1') {
    return DEFAULT_PRODUCT;
  }
  return DEFAULT_PRODUCT;
};
