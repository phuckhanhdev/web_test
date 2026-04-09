"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "./product_detail.css";

const FALLBACK_SHOP = "/user_icon.png";

export default function ProductDetailDescription({
  product,
  options = [],
  userID = "guest",
  isLiked = false,
  onLikeChange,
}) {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState(options[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [liked, setLiked] = useState(isLiked);
  const [shopImageError, setShopImageError] = useState(false);

  // Debug logging to verify API response
  useEffect(() => {
    if (product) {
      console.log("Product data:", product);
      console.log("Options array:", options);
      console.log("First option:", options[0]);
      console.log("First_Option_Price:", product.First_Option_Price);
    }
  }, [product, options]);

  if (!product) return null;

  // Get seller info from product.seller object or from product directly
  const seller = product.seller || {};
  const shopImage = shopImageError ? FALLBACK_SHOP : (seller.Shop_image || product.Shop_image || FALLBACK_SHOP);
  const shopName = seller.Shop_name || product.Shop_name || seller.Full_Name || "MyAnimeShop Store";
  const sellerId = seller.User_ID || product.Seller_ID || product.User_ID;

  // Get first valid option with price
  const getFirstValidOption = () => {
    if (!options || options.length === 0) return null;
    return options.find(opt => opt.Option_price && opt.Option_price > 0) || options[0];
  };

  const firstValidOption = getFirstValidOption();
  const maxQuantity = selectedOption?.Quantity || firstValidOption?.Quantity || 99;
  const price = selectedOption?.Option_price || firstValidOption?.Option_price || product.First_Option_Price || 0;
  
  // Only show "Liên hệ" if price is truly 0 and no options exist
  const displayPrice = price > 0 ? price : 0;

  const formatPrice = (p) => {
    const numPrice = Number(p);
    if (numPrice && !isNaN(numPrice) && numPrice > 0) {
      return `${Math.floor(numPrice).toLocaleString("vi-VN")}₫`;
    }
    return "Liên hệ";
  };

  const handleQuantityChange = (delta) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= maxQuantity) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = async () => {
    if (userID === "guest") {
      router.push("/sign_in");
      return;
    }

    if (options.length > 0 && !selectedOption) {
      toast.error("Vui lòng chọn phân loại sản phẩm");
      return;
    }

    try {
      const response = await fetch("/api/user/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.Product_ID,
          user_id: userID,
          option_number: selectedOption?.Option_number || 0,
          quantity: quantity,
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

  const handleLike = async () => {
    if (userID === "guest") {
      router.push("/sign_in");
      return;
    }

    try {
      const method = liked ? "DELETE" : "POST";
      const response = await fetch("/api/user/product", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.Product_ID,
          user_id: userID,
        }),
      });

      if (response.ok) {
        setLiked(!liked);
        onLikeChange?.(!liked);
        // Update like count
        fetch(`/api/user/product?product_id=${product.Product_ID}`, { method: "PUT" });
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // Get category name from product
  const categoryName = product.Category_Name || "";
  const categoryId = product.Category_ID;

  return (
    <>
      <div className="product-detail">
        {/* Breadcrumb */}
        <nav className="product-detail-breadcrumb">
          <Link href="/homepage">Trang chủ</Link>
          <span>/</span>
          {categoryName && categoryId && (
            <>
              <Link href={`/homepage/category/${categoryId}`}>
                {categoryName}
              </Link>
              <span>/</span>
            </>
          )}
          <span>{product.Product_title}</span>
        </nav>

        {/* Shop Info */}
        {sellerId && (
          <div className="product-detail-shop">
            <div className="product-detail-shop-avatar">
              <Image
                src={shopImage}
                alt={shopName}
                width={48}
                height={48}
                onError={() => setShopImageError(true)}
              />
            </div>
            <div className="product-detail-shop-info">
              <h4>{shopName}</h4>
              <Link
                href={`/homepage/shop/${encodeURIComponent(sellerId)}`}
                className="product-detail-shop-link"
              >
                Xem cửa hàng
              </Link>
            </div>
          </div>
        )}

        {/* Title */}
        <h1 className="product-detail-title">{product.Product_title}</h1>

        {/* Tags */}
        {categoryName && (
          <div className="product-detail-tags">
            <span className="product-detail-tag">{categoryName}</span>
          </div>
        )}

        {/* Likes */}
        {product.likes > 0 && (
          <p style={{ fontSize: "13px", color: "#999", marginBottom: "12px" }}>
            ❤️ {product.likes} lượt thích
          </p>
        )}

        {/* Price */}
        <div className="product-detail-price">{formatPrice(displayPrice)}</div>

        {/* Options */}
        <div className="product-detail-options">
          <div className="product-detail-option-label">Phân loại:</div>
          <div className="product-detail-option-list">
            {options && options.length > 0 ? (
              options.map((option) => (
                <button
                  key={option.Option_number}
                  className={`product-detail-option-btn ${
                    selectedOption?.Option_number === option.Option_number
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedOption(option);
                    setQuantity(1);
                  }}
                >
                  {option.Option_name || `Tùy chọn ${option.Option_number || ''}`}
                </button>
              ))
            ) : (
              <button className="product-detail-option-btn active">
                Mặc định
              </button>
            )}
          </div>
        </div>

        {/* Quantity */}
        <div className="product-detail-quantity">
          <span className="product-detail-quantity-label">Số lượng:</span>
          <div className="product-detail-quantity-control">
            <button
              className="product-detail-quantity-btn"
              onClick={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
            >
              −
            </button>
            <input
              type="text"
              className="product-detail-quantity-value"
              value={quantity}
              readOnly
            />
            <button
              className="product-detail-quantity-btn"
              onClick={() => handleQuantityChange(1)}
              disabled={quantity >= maxQuantity}
            >
              +
            </button>
          </div>
          <span className="product-detail-stock">{maxQuantity} sản phẩm có sẵn</span>
        </div>

        {/* Actions */}
        <div className="product-detail-actions">
          <button className="product-detail-add-cart" onClick={handleAddToCart}>
            Thêm vào giỏ hàng
          </button>
          <button
            className={`product-detail-wishlist ${liked ? "active" : ""}`}
            onClick={handleLike}
            title={liked ? "Bỏ thích" : "Thêm vào yêu thích"}
          >
            <svg
              viewBox="0 0 24 24"
              fill={liked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>

        {/* Description */}
        <div className="product-detail-description">
          <h3>Chi tiết sản phẩm</h3>
          <div className="product-detail-description-content">
            {product.Product_Description || `Sản phẩm ${product.Product_title || "anime"} chính hãng, chất lượng cao.

• Chất liệu: PVC cao cấp
• Kích thước: Theo mô tả sản phẩm
• Xuất xứ: Nhật Bản / Trung Quốc
• Bảo hành: 7 ngày đổi trả nếu lỗi từ nhà sản xuất

Cam kết:
✓ Hàng chính hãng 100%
✓ Kiểm tra kỹ trước khi giao
✓ Đóng gói cẩn thận, an toàn`}
          </div>
        </div>

        {/* Detailed descriptions if available */}
        {product.description && product.description.length > 0 && (
          <div className="product-detail-description">
            <h3>Thông tin bổ sung</h3>
            {product.description.map((desc) => (
              <div key={desc.Description_ID || desc.Description_number} className="product-detail-description-content" style={{ marginBottom: "12px" }}>
                {desc.Detail_Description}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
