"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import Product_cart from "@/components/product_cart/product_cart";
import "../../category/[category_id]/category.css";

export default function ProvincePage() {
  const params = useParams();
  const provinceId = params.province_id;

  const [userID, setUserID] = useState("guest");
  const [products, setProducts] = useState([]);
  const [provinceName, setProvinceName] = useState("");
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await getUserId();
        setUserID(id);

        // Fetch products by province
        const productUrl = id && id !== "guest"
          ? `/api/product?province_id=${provinceId}&user_id=${encodeURIComponent(id)}`
          : `/api/product?province_id=${provinceId}`;

        const prodRes = await fetch(productUrl);
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          setProducts(prodData.products || []);
          if (prodData.province_name) {
            setProvinceName(prodData.province_name);
          }
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (provinceId) {
      fetchData();
    }
  }, [provinceId]);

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
          <span>{provinceName || `Tỉnh ${provinceId}`}</span>
        </nav>
        <h1 className="listing-title">Sản phẩm tại {provinceName || `Tỉnh ${provinceId}`}</h1>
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
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <h3>Chưa có sản phẩm</h3>
              <p>Tỉnh này chưa có sản phẩm nào</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
