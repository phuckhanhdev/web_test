"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import Product_cart from "@/components/product_cart/product_cart";
import CategoryCart from "@/components/category_cart/category_cart";
import AdvertisementCart from "@/components/advertisement_cart/advertisement_cart";
import "./homepage.css";

// Banner images
const BANNERS = [
  "/banner-1.webp",
  "/banner-2.webp",
  "/banner-3.webp",
  "/banner-4.webp",
  "/banner-5.webp",
];

// Ad images
const ADS = ["/ad1.jpeg", "/ad2.jpeg", "/ad3.jpeg"];

// Categories mapping
const CATEGORIES = [
  { Category_ID: 1, Category_Name: "Mô hình" },
  { Category_ID: 2, Category_Name: "Trang phục" },
  { Category_ID: 3, Category_Name: "Dụng cụ học tập" },
  { Category_ID: 4, Category_Name: "Trang sức" },
  { Category_ID: 5, Category_Name: "Văn phòng phẩm" },
  { Category_ID: 6, Category_Name: "Đồng hồ" },
  { Category_ID: 7, Category_Name: "Phụ kiện đầu" },
  { Category_ID: 8, Category_Name: "Gối - thú nhồi bông" },
  { Category_ID: 9, Category_Name: "Mũ nón" },
  { Category_ID: 10, Category_Name: "Sách, đĩa" },
];

export default function HomePage() {
  const [userID, setUserID] = useState("guest");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user ID
        const id = await getUserId();
        setUserID(id || "guest");

        // Fetch products using correct API endpoint
        const productUrl = `/api/user/productForHomePage?user_id=${encodeURIComponent(id || "guest")}`;
        
        const prodRes = await fetch(productUrl);
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          // API returns array directly
          setProducts(Array.isArray(prodData) ? prodData : []);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader color="#F47521" size={50} />
        <p className="loading-text">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="homepage">
      {/* Banner Slider */}
      <section className="homepage-banner">
        <AdvertisementCart banners={BANNERS} autoPlay={true} interval={5000} />
      </section>

      {/* Categories */}
      <section className="homepage-categories">
        <div className="homepage-section-header">
          <h2 className="homepage-section-title">Danh mục sản phẩm</h2>
          <Link href="/homepage/products" className="homepage-section-link">
            Xem tất cả
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        <div className="homepage-categories-grid">
          {CATEGORIES.map((category) => (
            <CategoryCart key={category.Category_ID} category={category} />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="homepage-features">
        <div className="homepage-feature">
          <div className="homepage-feature-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
          <div className="homepage-feature-content">
            <h4>Giao hàng nhanh</h4>
            <p>Miễn phí cho đơn từ 500K</p>
          </div>
        </div>
        <div className="homepage-feature">
          <div className="homepage-feature-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div className="homepage-feature-content">
            <h4>Thanh toán an toàn</h4>
            <p>100% bảo mật</p>
          </div>
        </div>
        <div className="homepage-feature">
          <div className="homepage-feature-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </div>
          <div className="homepage-feature-content">
            <h4>Hỗ trợ 24/7</h4>
            <p>Luôn sẵn sàng hỗ trợ</p>
          </div>
        </div>
        <div className="homepage-feature">
          <div className="homepage-feature-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 4 23 10 17 10" />
              <path d="M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </div>
          <div className="homepage-feature-content">
            <h4>Đổi trả dễ dàng</h4>
            <p>Trong vòng 7 ngày</p>
          </div>
        </div>
      </section>

      {/* Ad Banners */}
      <section className="homepage-ad-grid">
        {ADS.map((ad, index) => (
          <div key={index} className="homepage-ad-card">
            <Image
              src={ad}
              alt={`Quảng cáo ${index + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              style={{ objectFit: "cover" }}
            />
          </div>
        ))}
      </section>

      {/* Products */}
      <section className="homepage-products">
        <div className="homepage-section-header">
          <h2 className="homepage-section-title">Sản phẩm nổi bật</h2>
          <Link href="/homepage/products" className="homepage-section-link">
            Xem tất cả
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        <div className="homepage-product-grid">
          {products.slice(0, 8).map((product) => (
            <Product_cart
              key={product.Product_ID}
              product={product}
              userID={userID}
            />
          ))}
        </div>
      </section>

      {/* More Products */}
      {products.length > 8 && (
        <section className="homepage-products">
          <div className="homepage-section-header">
            <h2 className="homepage-section-title">Sản phẩm khác</h2>
            <Link href="/homepage/products" className="homepage-section-link">
              Xem tất cả
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="homepage-product-grid">
            {products.slice(8, 16).map((product) => (
              <Product_cart
                key={product.Product_ID}
                product={product}
                userID={userID}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
