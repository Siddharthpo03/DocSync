import React from 'react';
import Header from './Header.jsx';
import AmbulanceButton from './AmbulanceButton.jsx';

/**
 * Shared layout for dashboard and app pages.
 * Provides consistent Header + content + AmbulanceButton.
 */
function PageLayout({ children, showAmbulance = true }) {
  return (
    <div className="page-layout">
      <Header />
      <main className="page-layout-main">
        {children}
      </main>
      {showAmbulance && <AmbulanceButton />}
    </div>
  );
}

export default PageLayout;
