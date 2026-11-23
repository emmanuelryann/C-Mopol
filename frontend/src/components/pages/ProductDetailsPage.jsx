import React, { useState, useEffect } from 'react';
import { navigate, Link } from '@reach/router';
import { useCart } from '../../context/CartContext';
import productService from '../../services/productService';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { TrustFeaturesBar } from '../home/TrustFeaturesBar';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';

import { ProductBreadcrumb } from '../product/ProductBreadcrumb';
import { ProductGallery } from '../product/ProductGallery';
import { ProductInfo } from '../product/ProductInfo';
import { ProductHighlights } from '../product/ProductHighlights';
import { ProductTabs } from '../product/ProductTabs';

export const ProductDetailsPage = ({ productId = 'oraimo-freepods-4' }) => {
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { addToCart, cartCount } = useCart();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    productService
      .getProduct(productId)
      .then((res) => {
        if (!isMounted) return;
        if (res && res.data && res.data.product) {
          const raw = res.data.product;

          // Format backend product data for presentation
          const fallbackImage = 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80';
          const imagesList = Array.isArray(raw.images) && raw.images.length > 0 ? raw.images : [fallbackImage];

          const formattedGallery = imagesList.map((url, idx) => ({
            id: `img-${idx}`,
            title: `${raw.name} View ${idx + 1}`,
            url,
            thumbnail: url,
            isVideo: false,
          }));

          const formattedProduct = {
            id: raw._id,
            _id: raw._id,
            slug: raw.slug || raw._id,
            name: raw.name,
            tag: raw.isPreOrder ? 'Pre-order' : 'Verified Brand',
            brand: 'C-Mopol',
            category: raw.category?.name || 'Accessories',
            subcategory: 'Mobile Gear',
            subtitle: raw.description ? raw.description.slice(0, 80) : 'High quality mobile accessory',
            price: raw.price,
            originalPrice: raw.compareAtPrice || null,
            discount: raw.compareAtPrice && raw.compareAtPrice > raw.price
              ? `Save ${Math.round(((raw.compareAtPrice - raw.price) / raw.compareAtPrice) * 100)}%`
              : null,
            rating: 4.8,
            reviewsCount: 120,
            stockStatus: raw.isPreOrder ? 'Pre-order' : (raw.stock > 0 ? 'In stock' : 'Pre-order'),
            shippingText: raw.isPreOrder ? 'Ships on release date' : 'Ships in 1-2 days',
            isPreOrder: Boolean(raw.isPreOrder),
            stock: raw.stock,
            colors: [
              { id: 'c-1', name: 'Standard', hex: '#111827', border: '#374151' },
            ],
            gallery: formattedGallery,
            highlights: [
              'Authentic and quality guaranteed',
              'Fast delivery across Ghana',
              'Full manufacturer warranty',
              'Easy returns and support',
            ],
            description: {
              overview: raw.description || 'Genuine mobile accessory tested for maximum durability and high performance.',
              features: [
                {
                  title: 'Premium Build Quality',
                  text: 'Engineered with durable materials designed to withstand daily use in Ghana.',
                },
                {
                  title: 'Official Ghana Warranty',
                  text: 'Covered with 100% C-Mopol guarantee and fast customer support.',
                },
              ],
              inTheBox: [
                `${raw.name}`,
                'User Manual & Warranty Card',
              ],
            },
            specifications: [
              { label: 'Product Name', value: raw.name },
              { label: 'Category', value: raw.category?.name || 'Accessories' },
              { label: 'SKU', value: raw.sku || 'N/A' },
              { label: 'Stock Status', value: raw.isPreOrder ? 'Available for Pre-order' : `${raw.stock} unit(s) in stock` },
            ],
            reviews: [
              {
                id: 'rev-1',
                author: 'Kofi Mensah',
                location: 'Accra, Ghana',
                rating: 5,
                date: '2 days ago',
                title: 'Excellent quality!',
                comment: 'Very reliable and fast delivery by C-Mopol.',
                verified: true,
              },
            ],
            reviewsCount: 1,
          };

          setProduct(formattedProduct);
        } else {
          setError('Product not found.');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Product not found.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productId]);

  const handleAddToCart = (item, qty, color) => {
    addToCart(item, qty || 1, color);
  };

  const handleBuyNow = (item, qty, color) => {
    addToCart(item, qty || 1, color);
    navigate('/cart');
  };

  return (
    <div className="product-page-root">
      {/* 1. Top Utility Header Bar */}
      <TopUtilityBar />

      {/* Sticky Header Group: Nav Bar & Category Bar stick together at top */}
      <div className="sticky-header-container">
        {/* 2. Main Brand Header with Search */}
        <MainHeader
          cartCount={cartCount}
          onToggleMobileNav={() => setIsMobileNavOpen(true)}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* 3. Category Navigation Bar */}
        <CategoriesNav activeCategory={product?.category ? product.category.toLowerCase() : ''} />
      </div>

      {/* 4. Main Product Details Content */}
      <main className="product-page-main">
        <div className="product-page-container">
          {isLoading ? (
            <div style={{ padding: '4rem 1rem', textAlign: 'center', color: '#64748B' }}>
              <h3>Loading product details...</h3>
            </div>
          ) : error || !product ? (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '0.5rem',
                border: '0.0625rem solid #E2E8F0',
                padding: '3rem 1.5rem',
                textAlign: 'center',
              }}
            >
              <h2 style={{ color: '#0B1B33', marginBottom: '0.75rem' }}>Product Not Found</h2>
              <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>
                {error || 'The requested product is not available in the database.'}
              </p>
              <Link
                to="/"
                style={{
                  backgroundColor: '#F57C00',
                  color: '#FFFFFF',
                  padding: '0.625rem 1.5rem',
                  borderRadius: '0.375rem',
                  textDecoration: 'none',
                  fontWeight: 700,
                }}
              >
                Back to Homepage
              </Link>
            </div>
          ) : (
            <>
              {/* Breadcrumb Navigation */}
              <ProductBreadcrumb
                category={product.category}
                categorySlug={product.category ? product.category.toLowerCase() : 'audio'}
                subcategory={product.subcategory}
                productName={product.name}
              />

              {/* Main 2-Column Showcase Grid */}
              <div className="product-showcase-grid">
                {/* Left Column: Gallery & Highlights */}
                <div className="showcase-left-col">
                  <ProductGallery gallery={product.gallery} productName={product.name} />
                  <ProductHighlights highlights={product.highlights} />
                </div>

                {/* Right Column: Title, Pricing, Variants & Purchase */}
                <div className="showcase-right-col">
                  <ProductInfo
                    product={product}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                  />
                </div>
              </div>

              {/* Bottom Tabs: Description, Specifications & Reviews */}
              <ProductTabs
                description={product.description}
                specifications={product.specifications}
                reviews={product.reviews}
                reviewsCount={product.reviewsCount}
              />
            </>
          )}

          {/* 5. Trust Guarantees Bar (Positioned exactly as on Homepage) */}
          <div className="product-trust-section">
            <TrustFeaturesBar />
          </div>
        </div>
      </main>

      {/* 6. Site Footer */}
      <HomeFooter />

      {/* Mobile Slide-Out Drawer */}
      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </div>
  );
};

export default ProductDetailsPage;
