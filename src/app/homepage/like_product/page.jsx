"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import Product_cart from "@/components/product_cart/product_cart";
import "../category/[category_id]/category.css";

export default function LikedProductsPage() {
  const router = useRouter();
  const [userID, setUserID] = useState("guest");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await getUserId();
        setUserID(id || "guest");

        if (!id || id === "guest") {
          router.push("/sign_in");
          return;
        }

        // Fetch liked products using correct API endpoint
        const response = await fetch(`/api/user/product_like?user_id=${encodeURIComponent(id)}`);
        if (response.ok) {
          const data = await response.json();
          // API returns array directly, mark all as liked
          const likedProducts = (Array.isArray(data) ? data : []).map((p) => ({
            ...p,
            isLiked: true,
          }));
          setProducts(likedProducts);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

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

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader color="#F47521" size={50} />
        <p className="loading-text">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="listing-page">
      {/* Header */}
      <div className="listing-header">
        <nav className="listing-breadcrumb">
          <Link href="/homepage">Trang chủ</Link>
          <span>/</span>
          <span>Sản phẩm yêu thích</span>
        </nav>
        <h1 className="listing-title">Sản phẩm yêu thích</h1>
        <p className="listing-count">{products.length} sản phẩm</p>
      </div>

      <div className="listing-grid" style={{ gridTemplateColumns: "1fr" }}>
        {/* Main Content */}
        <div className="listing-content">
          {/* Sort Bar */}
          {products.length > 0 && (
            <div className="listing-sort">
              <span className="listing-sort-label">Sắp xếp theo:</span>
              <select
                className="listing-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Mới nhất</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
                <option value="name">Tên A-Z</option>
              </select>
            </div>
          )}

          {/* Products */}
          {sortedProducts.length > 0 ? (
            <div className="listing-products">
              {sortedProducts.map((product) => (
                <Product_cart
                  key={product.Product_ID}
                  product={product}
                  userID={userID}
                />
              ))}
            </div>
          ) : (
            <div className="listing-empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <h3>Chưa có sản phẩm yêu thích</h3>
              <p>Hãy thêm sản phẩm vào danh sách yêu thích của bạn</p>
              <Link href="/homepage" className="btn btn-primary" style={{ marginTop: "var(--space-lg)" }}>
                Khám phá sản phẩm
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
