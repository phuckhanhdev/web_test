"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import Product_cart from "@/components/product_cart/product_cart";
import "./category.css";

const CATEGORY_IMAGES = {
  1: "/1.webp",
  2: "/2.webp",
  3: "/3.webp",
  4: "/4.webp",
  5: "/5.webp",
  6: "/6.webp",
  7: "/7.webp",
  8: "/8.webp",
  9: "/9.webp",
  10: "/10.webp",
};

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

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params.category_id;

  const [userID, setUserID] = useState("guest");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");

  const categoryName = CATEGORY_NAMES[parseInt(categoryId)] || "Danh mục";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await getUserId();
        setUserID(id || "guest");

        // Fetch products using correct API endpoint
        const productUrl = `/api/user/category?category_id=${categoryId}&user_id=${encodeURIComponent(id || "guest")}`;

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

    if (categoryId) {
      fetchData();
    }
  }, [categoryId]);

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
      {/* Category Banner */}
      <div className="listing-banner">
        <Image
          src={CATEGORY_IMAGES[parseInt(categoryId)] || "/banner-1.webp"}
          alt={categoryName}
          fill
          style={{ objectFit: "cover" }}
        />
        <div className="listing-banner-overlay">
          <h1 className="listing-banner-title">{categoryName}</h1>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="listing-header">
        <nav className="listing-breadcrumb">
          <Link href="/homepage">Trang chủ</Link>
          <span>/</span>
          <span>{categoryName}</span>
        </nav>
        <p className="listing-count">{products.length} sản phẩm</p>
      </div>

      <div className="listing-grid">
        {/* Sidebar */}
        <aside className="listing-sidebar">
          <div className="listing-filter">
            <h3 className="listing-filter-title">Danh mục</h3>
            <div className="listing-filter-list">
              {ALL_CATEGORIES.map((cat) => (
                <Link
                  key={cat.Category_ID}
                  href={`/homepage/category/${cat.Category_ID}`}
                  className={`listing-filter-item ${
                    cat.Category_ID === parseInt(categoryId) ? "active" : ""
                  }`}
                >
                  <div className="listing-filter-checkbox" />
                  {cat.Category_Name}
                </Link>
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
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <h3>Chưa có sản phẩm</h3>
              <p>Danh mục này hiện chưa có sản phẩm nào</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
