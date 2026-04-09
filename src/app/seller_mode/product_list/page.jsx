"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ClipLoader } from "react-spinners";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getUserId } from "@/config/auth-client";
import "./product_list.css";

export default function ProductListPage() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteModal, setDeleteModal] = useState({ open: false, product: null });

  useEffect(() => {
    getUserId().then((id) => setUserId(id));
  }, []);

  const fetchProducts = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/seller/products?seller_id=${userId}`);
      if (res.ok) {
        const data = await res.json();
        console.log("Products API response:", data); // Debug
        if (data && data.length > 0) {
          console.log("First product:", data[0]); // Debug
          console.log("First product First_Option_Price:", data[0]?.First_Option_Price); // Debug
        }
        setProducts(data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchProducts();
    }
  }, [userId]);

  const formatPrice = (price) => {
    return Math.floor(Number(price) || 0).toLocaleString("vi-VN") + "₫";
  };

  const filteredProducts = products.filter((p) =>
    p.Product_title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteProduct = async () => {
    if (!deleteModal.product) return;
    
    try {
      const res = await fetch("/api/seller/product", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Product_ID: deleteModal.product.Product_ID }),
      });

      if (res.ok) {
        toast.success("Đã xóa sản phẩm!");
        setDeleteModal({ open: false, product: null });
        fetchProducts();
      } else {
        toast.error("Không thể xóa sản phẩm");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Có lỗi xảy ra");
    }
  };

  if (loading) {
    return (
      <div className="seller-loading">
        <ClipLoader color="#F47521" size={40} />
        <p className="seller-loading-text">Đang tải sản phẩm...</p>
      </div>
    );
  }

  return (
    <div className="products-page">
      <ToastContainer position="bottom-right" autoClose={2000} />
      
      {/* Header */}
      <div className="seller-page-header">
        <div>
          <h1 className="seller-page-title">Quản lý sản phẩm</h1>
          <p className="seller-page-subtitle">{products.length} sản phẩm</p>
        </div>
        <Link href="/seller_mode/upload_product" className="seller-btn seller-btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Thêm sản phẩm
        </Link>
      </div>

      {/* Search Bar */}
      <div className="seller-search-bar">
        <div className="seller-search-input">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="seller-product-grid">
          {filteredProducts.map((product) => (
            <div key={product.Product_ID} className="seller-product-card">
              <div className="seller-product-card-image">
                <Image
                  src={product.First_Image || product.Image_url || "/product_1.webp"}
                  alt={product.Product_title}
                  fill
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className="seller-product-card-body">
                <h3 className="seller-product-card-title">{product.Product_title}</h3>
                <p className="seller-product-card-price">
                  {formatPrice(product.First_Option_Price || 0)}
                </p>
                <p className="seller-product-card-stock">
                  {product.First_Option_Name || "Mặc định"}
                </p>
              </div>
              <div className="seller-product-card-actions">
                <Link
                  href={`/seller_mode/product_list/${product.Product_ID}`}
                  className="seller-btn seller-btn-ghost seller-btn-sm"
                  style={{ flex: 1 }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Sửa
                </Link>
                <button
                  className="seller-btn seller-btn-ghost seller-btn-sm products-delete-btn"
                  onClick={() => setDeleteModal({ open: true, product })}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="seller-card">
          <div className="seller-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
            <h3 className="seller-empty-title">
              {searchQuery ? "Không tìm thấy sản phẩm" : "Chưa có sản phẩm"}
            </h3>
            <p className="seller-empty-text">
              {searchQuery 
                ? `Không có sản phẩm nào phù hợp với "${searchQuery}"`
                : "Bắt đầu bán hàng bằng cách thêm sản phẩm đầu tiên"}
            </p>
            {!searchQuery && (
              <Link href="/seller_mode/upload_product" className="seller-btn seller-btn-primary">
                Thêm sản phẩm
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.open && (
        <div className="seller-modal-overlay" onClick={() => setDeleteModal({ open: false, product: null })}>
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <h3 className="seller-modal-title">Xác nhận xóa</h3>
              <button
                className="seller-modal-close"
                onClick={() => setDeleteModal({ open: false, product: null })}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="seller-modal-body">
              <p>Bạn có chắc muốn xóa sản phẩm <strong>{deleteModal.product?.Product_title}</strong>?</p>
              <p style={{ color: "#666", marginTop: "8px" }}>Hành động này không thể hoàn tác.</p>
            </div>
            <div className="seller-modal-footer">
              <button
                className="seller-btn seller-btn-secondary"
                onClick={() => setDeleteModal({ open: false, product: null })}
              >
                Hủy
              </button>
              <button
                className="seller-btn products-delete-confirm-btn"
                onClick={handleDeleteProduct}
              >
                Xóa sản phẩm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
