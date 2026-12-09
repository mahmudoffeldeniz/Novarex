import { BACKEND_ORIGIN } from "../services/apiOrigin";

import React from 'react';
import './Hero.css';

export default function Hero({ cars = [] }) {
  const heroCar =
    cars.find(car =>
      car.imageUrl &&
      car.title?.toLowerCase().includes('maybach')
    ) ||
    cars.find(car => car.imageUrl);

  const scrollToCars = () => {
    document.getElementById('automobiles')?.scrollIntoView({
      behavior: window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches ? 'auto' : 'smooth'
    });
  };

  return (
    <section className="nv-hero">

      <div className="nv-hero-grid" />
      <div className="nv-hero-glow" />

      <div className="nv-hero-inner">

        <div className="nv-hero-content">

          <div className="nv-hero-label">
            <span className="nv-hero-dot" />
            PREMIUM AUTOMOTIVE MANAGEMENT
          </div>

          <h1>
            İdarəetmədə
            <br />
            yeni bir <span>standart.</span>
          </h1>

          <p>
            Avtomobillərinizi və bütün xərclərinizi
            vahid platformada idarə edin.
            Sadə, müasir və peşəkar.
          </p>

          <div className="nv-hero-buttons">

            <button
              className="nv-hero-button"
              onClick={scrollToCars}
            >
              Avtomobillərə bax
              <span>↗</span>
            </button>

            <div className="nv-hero-status">
              <span />
              Sistem aktivdir
            </div>

          </div>

          <div className="nv-hero-features">

            <div>
              <strong>
                {String(cars.length).padStart(2, '0')}
              </strong>
              <small>Avtomobil</small>
            </div>

            <div>
              <strong>24/7</strong>
              <small>İdarəetmə</small>
            </div>

            <div>
              <strong>100%</strong>
              <small>Nəzarət</small>
            </div>

          </div>

        </div>

        <div className="nv-hero-visual">

          <div className="nv-hero-ring ring-one" />
          <div className="nv-hero-ring ring-two" />
          <div className="nv-hero-ring ring-three" />

          <div className="nv-hero-background-text">
            NOVAREX
          </div>

          {heroCar?.imageUrl && (
            <img
              key={heroCar.imageUrl}
              className="nv-hero-car"
              src={`${BACKEND_ORIGIN}${heroCar.imageUrl}`}
              alt={heroCar.title}
              onError={e => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}

          <div className="nv-hero-image-shade" />

          <div className="nv-hero-car-label">
            <small>THE NEXT LEVEL</small>
            <strong>NOVAREX</strong>
            <span>Automotive Management</span>
          </div>

          <div className="nv-hero-corner corner-top" />
          <div className="nv-hero-corner corner-bottom" />

        </div>

      </div>

      <div className="nv-hero-bottom">
        <span>PRECISION. CONTROL. PERFORMANCE.</span>

        <button onClick={scrollToCars}>
          SCROLL TO EXPLORE ↓
        </button>

        <span>EST. 2026</span>
      </div>

    </section>
  );
}
