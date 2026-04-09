"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "./product_cart.css";

const FALLBACK_IMAGE = "/product_1.webp";
const FALLBACK_SHOP = "/user_icon.png";

export default function Product_cart({ product, userID, freeship }) {
  const router = useRouter();
  const [isLiked, setIsLiked] = useState(product?.isLiked === 1 || product?.isLiked === true || false);
  const [imageError, setImageError] = useState(false);
  const [shopImageError, setShopImageError] = useState(false);

  if (!product) return null;

  // Handle different field names from different APIs
  const productImage = imageError 
    ? FALLBACK_IMAGE 
    : (product.First_Image || product.Product_Image || FALLBACK_IMAGE);
  const shopImage = shopImageError 
    ? FALLBACK_SHOP 
    : (product.Shop_image || FALLBACK_SHOP);
  const shopName = product.Shop_name || "MyAnimeShop Store";
  const productTitle = product.Product_title || "Sản phẩm Anime";
  const rawPrice = product.First_Option_Price || product.Product_Price || 0;
  // Use actual price, formatPrice will show "Liên hệ" if 0
  const productPrice = rawPrice;
  const categoryName = product.Category_Name || "Mô hình";

  const handleClick = () => {
    router.push(`/homepage/${product.Product_ID}`);
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    
    if (userID === "guest") {
      router.push("/sign_in");
      return;
    }

    try {
      const response = await fetch("/api/user/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.Product_ID,
          user_id: userID,
          option_number: 0,
          quantity: 1,
        }),
      });

      if (response.ok) {
        toast.success("Đã thêm vào giỏ hàng!");
      } else {
        toast.error("Không thể thêm vào giỏ hàng");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    
    if (userID === "guest") {
      router.push("/sign_in");
      return;
    }

    try {
      const method = isLiked ? "DELETE" : "POST";
      const response = await fetch("/api/user/product", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.Product_ID,
          user_id: userID,
        }),
      });

      if (response.ok) {
        setIsLiked(!isLiked);
        // Update like count
        fetch(`/api/user/product?product_id=${product.Product_ID}`, { method: "PUT" });
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // Format price
  const formatPrice = (price) => {
    const numPrice = Number(price);
    if (numPrice && !isNaN(numPrice) && numPrice > 0) {
      return `${Math.floor(numPrice).toLocaleString("vi-VN")}₫`;
    }
    return "Liên hệ";
  };

  return (
    <div className="product-card" onClick={handleClick}>
        {/* Product Image */}
        <div className="product-card-image">
          <Image
            src={productImage}
            alt={productTitle}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            onError={() => setImageError(true)}
            style={{ objectFit: "cover" }}
          />
          
          {/* Wishlist Button */}
          <button
            className={`product-card-wishlist ${isLiked ? "active" : ""}`}
            onClick={handleLike}
            title={isLiked ? "Bỏ thích" : "Thêm vào yêu thích"}
          >
            <svg viewBox="0 0 24 24" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
          
          {/* Badges */}
          <div className="product-card-badges">
            {freeship && (
              <span className="product-card-badge freeship">Miễn phí ship</span>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="product-card-info">
          {/* Shop */}
          <div className="product-card-shop">
            <div className="product-card-shop-avatar">
              <Image
                src={shopImage}
                alt={shopName}
                width={20}
                height={20}
                onError={() => setShopImageError(true)}
              />
            </div>
            <span className="product-card-shop-name">{shopName}</span>
          </div>

          {/* Title */}
          <h3 className="product-card-title">{productTitle}</h3>

          {/* Tags (if any) */}
          {categoryName && (
            <div className="product-card-tags">
              <span className="product-card-tag">{categoryName}</span>
            </div>
          )}

          {/* Rating (if available) */}
          {product.rating > 0 && (
            <div className="product-card-rating">
              <svg viewBox="0 0 24 24">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>{product.rating.toFixed(1)}</span>
            </div>
          )}

          {/* Price */}
          <div className="product-card-price">
            {formatPrice(productPrice)}
          </div>

          {/* Add to Cart Button */}
          <button className="product-card-button" onClick={handleAddToCart}>
            Thêm vào giỏ
          </button>
        </div>
      </div>
  );
}
