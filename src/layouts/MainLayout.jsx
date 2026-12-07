import React, { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import SeoManager from '../components/common/SeoManager';
import { useSiteEffects } from '../hooks/useSiteEffects';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant' // Instant scroll on route transition for clean multi-page feel
    });
  }, [pathname]);

  return null;
}

export default function MainLayout() {
  const wrapperRef = useRef(null);
  useSiteEffects(wrapperRef);

  return (
    <div className="site-wrapper" ref={wrapperRef}>
      <ScrollToTop />
      <SeoManager />
      <Navbar />
      <main id="main-content" className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

