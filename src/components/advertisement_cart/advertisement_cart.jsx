"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import "./advertisement.css";

const BANNER_IMAGES = [
  "/banner-1.webp",
  "/banner-2.webp",
  "/banner-3.webp",
  "/banner-4.webp",
  "/banner-5.webp",
];

export default function AdvertisementCart({ banners = BANNER_IMAGES, autoPlay = true, interval = 5000 }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState({});

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  // Auto-play
  useEffect(() => {
    if (!autoPlay) return;

    const timer = setInterval(goToNext, interval);
    return () => clearInterval(timer);
  }, [autoPlay, interval, goToNext]);

  const handleImageError = (index) => {
    setImageErrors((prev) => ({ ...prev, [index]: true }));
  };

  if (!banners || banners.length === 0) return null;

  return (
    <div className="ad-slider">
      {/* Slides */}
      <div
        className="ad-slider-track"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner, index) => (
          <div key={index} className="ad-slider-slide">
            <div className="ad-slider-image">
              {!imageErrors[index] && (
                <Image
                  src={banner}
                  alt={`Banner ${index + 1}`}
                  fill
                  sizes="100vw"
                  priority={index === 0}
                  onError={() => handleImageError(index)}
                  style={{ objectFit: "cover" }}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Arrow Controls */}
      {banners.length > 1 && (
        <>
          <button className="ad-slider-arrow prev" onClick={goToPrev}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button className="ad-slider-arrow next" onClick={goToNext}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </>
      )}

      {/* Dot Controls */}
      {banners.length > 1 && (
        <div className="ad-slider-controls">
          {banners.map((_, index) => (
            <button
              key={index}
              className={`ad-slider-dot ${index === currentIndex ? "active" : ""}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
