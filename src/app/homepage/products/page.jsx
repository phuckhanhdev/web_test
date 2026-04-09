"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import Product_cart from "@/components/product_cart/product_cart";
import "../category/[category_id]/category.css";

const CATEGORY_NAMES = {
  1: "Mô hình",
  2: "Trang phục",
  3: "Dụng cụ học tập",
  4: "Trang sức",
  5: "Văn phòng phẩm",
  6: "Đồng hồ",
  7: "Phụ kiện đầu",
  8: "Gối - thú nhồi bông",
  9: "Mũ nón",
  10: "Sách, đĩa",
};

const ALL_CATEGORIES = Object.entries(CATEGORY_NAMES).map(([id, name]) => ({
  Category_ID: parseInt(id),
  Category_Name: name,
}));

export default function AllProductsPage() {
  const [userID, setUserID] = useState("guest");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await getUserId();
        setUserID(id || "guest");

        // Fetch all products using homepage API (gets products from all categories)
        const productUrl = `/api/user/productForHomePage?user_id=${encodeURIComponent(id || "guest")}`;

        const prodRes = await fetch(productUrl);
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          // API returns array directly
          setProducts(Array.isArray(prodData) ? prodData : []);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter by category
  const filteredProducts = selectedCategory
    ? products.filter((p) => p.Category_ID === selectedCategory)
    : products;

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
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
          <span>Tất cả sản phẩm</span>
        </nav>
        <h1 className="listing-title">Tất cả sản phẩm</h1>
        <p className="listing-count">{filteredProducts.length} sản phẩm</p>
      </div>

      <div className="listing-grid">
        {/* Sidebar */}
        <aside className="listing-sidebar">
          <div className="listing-filter">
            <h3 className="listing-filter-title">Danh mục</h3>
            <div className="listing-filter-list">
              <button
                className={`listing-filter-item ${!selectedCategory ? "active" : ""}`}
                onClick={() => setSelectedCategory(null)}
              >
                <div className="listing-filter-checkbox" />
                Tất cả
              </button>
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat.Category_ID}
                  className={`listing-filter-item ${
                    selectedCategory === cat.Category_ID ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(cat.Category_ID)}
                >
                  <div className="listing-filter-checkbox" />
                  {cat.Category_Name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="listing-content">
          {/* Sort Bar */}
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
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="9" y1="21" x2="9" y2="9" />
              </svg>
              <h3>Chưa có sản phẩm</h3>
              <p>Hiện chưa có sản phẩm nào trong cửa hàng</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
