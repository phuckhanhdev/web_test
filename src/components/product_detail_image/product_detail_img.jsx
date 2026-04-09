"use client";
import { useState } from "react";
import Image from "next/image";
import "./product_detail_img.css";

const FALLBACK_IMAGE = "/product_1.webp";

export default function ProductDetailImage({ images = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState({});

  // Ensure we have at least one image
  const imageList = images.length > 0 ? images : [FALLBACK_IMAGE];

  const handleImageError = (index) => {
    setImageErrors((prev) => ({ ...prev, [index]: true }));
  };

  const getImageSrc = (index) => {
    if (imageErrors[index]) return FALLBACK_IMAGE;
    return imageList[index] || FALLBACK_IMAGE;
  };

  return (
    <div className="product-gallery">
      {/* Main Image */}
      <div className="product-gallery-main">
        <Image
          src={getImageSrc(selectedIndex)}
          alt="Product image"
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
          onError={() => handleImageError(selectedIndex)}
          style={{ objectFit: "contain" }}
        />
        
        {/* Zoom Button */}
        <button className="product-gallery-zoom" title="Phóng to">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" />
          </svg>
        </button>
      </div>

      {/* Thumbnails */}
      {imageList.length > 1 && (
        <div className="product-gallery-thumbnails">
          {imageList.map((image, index) => (
            <button
              key={index}
              className={`product-gallery-thumb ${index === selectedIndex ? "active" : ""}`}
              onClick={() => setSelectedIndex(index)}
            >
              <Image
                src={getImageSrc(index)}
                alt={`Thumbnail ${index + 1}`}
                width={80}
                height={80}
                onError={() => handleImageError(index)}
                style={{ objectFit: "cover" }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
