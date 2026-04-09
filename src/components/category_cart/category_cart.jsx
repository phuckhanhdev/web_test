"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import "./category_cart.css";

// Category images mapping
const CATEGORY_IMAGES = {
  1: "/1.webp",   // Mô hình
  2: "/2.webp",   // Trang phục
  3: "/3.webp",   // Dụng cụ học tập
  4: "/4.webp",   // Trang sức
  5: "/5.webp",   // Văn phòng phẩm
  6: "/6.webp",   // Đồng hồ
  7: "/7.webp",   // Phụ kiện đầu
  8: "/8.webp",   // Gối - thú nhồi bông
  9: "/9.webp",   // Mũ nón
  10: "/10.webp", // Sách, đĩa
};

const FALLBACK_IMAGE = "/product_1.webp";

export default function CategoryCart({ category, variant = "default" }) {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);

  if (!category) return null;

  // Get image URL - prioritize category image from API, then use mapping, then fallback
  const getImageUrl = () => {
    if (imageError) return FALLBACK_IMAGE;
    if (category.Category_Image) return category.Category_Image;
    if (CATEGORY_IMAGES[category.Category_ID]) return CATEGORY_IMAGES[category.Category_ID];
    return FALLBACK_IMAGE;
  };

  const handleClick = () => {
    router.push(`/homepage/category/${category.Category_ID}`);
  };

  return (
    <div className={`category-card ${variant}`} onClick={handleClick}>
      {/* Category Image */}
      <div className="category-card-image">
        <Image
          src={getImageUrl()}
          alt={category.Category_Name || "Danh mục"}
          fill
          sizes="(max-width: 768px) 33vw, 20vw"
          onError={() => setImageError(true)}
          style={{ objectFit: "cover" }}
        />
      </div>

      {/* Hover Icon */}
      <div className="category-card-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>

      {/* Category Info */}
      <div className="category-card-content">
        <h3 className="category-card-name">{category.Category_Name}</h3>
        {category.product_count !== undefined && (
          <span className="category-card-count">
            {category.product_count} sản phẩm
          </span>
        )}
      </div>
    </div>
  );
}
