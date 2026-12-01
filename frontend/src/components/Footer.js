
import React from 'react';
import './Footer.css';

export default function Footer() {

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches ? 'auto' : 'smooth'
    });
  };

  return (
    <footer className="nv-footer">

      <div className="nv-footer-container">

        <div className="nv-footer-top">

          <div className="nv-footer-brand">

            <div className="nv-footer-logo">
              N
            </div>

            <div className="nv-footer-brand-text">
              <strong>NOVAREX</strong>
              <small>AUTOMOTIVE MANAGEMENT</small>
            </div>

          </div>

          <button
            type="button"
            className="nv-footer-scroll"
            onClick={scrollToTop}
            aria-label="Səhifənin yuxarısına qayıt"
            title="Yuxarı qayıt"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5" />
              <path d="M5 12L12 5L19 12" />
            </svg>
          </button>

        </div>

        <div className="nv-footer-bottom">

          <p>
            © {new Date().getFullYear()} NOVAREX.
            Bütün hüquqlar qorunur.
          </p>

          <span className="nv-footer-slogan">
            PRECISION. CONTROL. PERFORMANCE.
          </span>

        </div>

      </div>

    </footer>
  );
}
