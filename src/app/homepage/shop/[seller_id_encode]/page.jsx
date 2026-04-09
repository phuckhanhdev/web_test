"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import Product_cart from "@/components/product_cart/product_cart";
import "./page.css";

const FALLBACK_AVATAR = "/user_icon.png";
const FALLBACK_BANNER = "/banner-1.webp";

export default function ShopPage() {
  const params = useParams();
  const sellerId = decodeURIComponent(params.seller_id_encode || "");

  const [userID, setUserID] = useState("guest");
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [avatarError, setAvatarError] = useState(false);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await getUserId();
        setUserID(id || "guest");

        // Fetch shop data using correct API endpoint
        const shopRes = await fetch(
          `/api/user/shop?seller_id=${encodeURIComponent(sellerId)}&user_id=${encodeURIComponent(id || "guest")}`
        );
        
        if (shopRes.ok) {
          const shopData = await shopRes.json();
          // API returns { products, shop_in4 }
          setProducts(shopData.products || []);
          setSeller(shopData.shop_in4 || null);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (sellerId) {
      fetchData();
    }
  }, [sellerId]);

  // Sort products
  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case "price-asc":
        return (Number(a.First_Option_Price) || 0) - (Number(b.First_Option_Price) || 0);
      case "price-desc":
        return (Number(b.First_Option_Price) || 0) - (Number(a.First_Option_Price) || 0);
      case "name":
        return (a.Product_title || "").localeCompare(b.Product_title || "");
      default:
        return 0;
    }
  });

  const avatarSrc = avatarError ? FALLBACK_AVATAR : (seller?.Shop_image || FALLBACK_AVATAR);

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader color="#F47521" size={50} />
        <p className="loading-text">Đang tải...</p>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="empty-state">
        <h3>Không tìm thấy cửa hàng</h3>
        <p>Cửa hàng bạn tìm kiếm không tồn tại</p>
        <Link href="/homepage" className="btn btn-primary">
          Về trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="shop-page">
      {/* Shop Banner */}
      <div className="shop-banner">
        <div className="shop-banner-bg">
          <Image
            src={FALLBACK_BANNER}
            alt="Banner"
            fill
            style={{ objectFit: "cover" }}
          />
        </div>
        <div className="shop-banner-content">
          <div className="shop-avatar">
            <Image
              src={avatarSrc}
              alt={seller.Shop_name || "Shop"}
              width={100}
              height={100}
              onError={() => setAvatarError(true)}
              style={{ objectFit: "cover" }}
            />
          </div>
          <div className="shop-info">
            <h1>{seller.Shop_name || seller.Full_Name || "Cửa hàng"}</h1>
            <div className="shop-stats">
              <div className="shop-stat">
                <div className="shop-stat-value">{products.length}</div>
                <div className="shop-stat-label">Sản phẩm</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <nav className="shop-breadcrumb">
        <Link href="/homepage">Trang chủ</Link>
        <span>/</span>
        <span>{seller.Shop_name || seller.Full_Name || "Cửa hàng"}</span>
      </nav>

      {/* Products */}
      <section className="shop-products">
        <div className="shop-products-header">
          <h2 className="shop-products-title">Sản phẩm của cửa hàng</h2>
          <select
            className="shop-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Mới nhất</option>
            <option value="price-asc">Giá tăng dần</option>
            <option value="price-desc">Giá giảm dần</option>
            <option value="name">Tên A-Z</option>
          </select>
        </div>

        {sortedProducts.length > 0 ? (
          <div className="shop-products-grid">
            {sortedProducts.map((product) => (
              <Product_cart
                key={product.Product_ID}
                product={product}
                userID={userID}
              />
            ))}
          </div>
        ) : (
          <div className="shop-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
            <h3>Chưa có sản phẩm</h3>
            <p>Cửa hàng này chưa có sản phẩm nào</p>
          </div>
        )}
      </section>
    </div>
  );
}
