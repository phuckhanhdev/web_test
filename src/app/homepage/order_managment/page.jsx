"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import "./order_managment.css";

const FALLBACK_IMAGE = "/product_1.webp";

const ORDER_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "Waiting confirmation", label: "Chờ xác nhận" },
  { id: "Packiging", label: "Đang xử lý" },
  { id: "Shipping", label: "Đang giao" },
  { id: "Complete", label: "Đã giao" },
  { id: "Reject", label: "Đã hủy" },
];

// Map DB Status values to Vietnamese labels and CSS classes
const STATUS_MAP = {
  "Waiting confirmation": { label: "Chờ xác nhận", class: "status-pending" },
  "Packiging": { label: "Đang xử lý", class: "status-processing" },
  "Shipping": { label: "Đang giao", class: "status-shipped" },
  "Complete": { label: "Đã giao", class: "status-completed" },
  "Reject": { label: "Đã hủy", class: "status-cancelled" },
};

export default function OrderManagementPage() {
  const router = useRouter();
  const [userID, setUserID] = useState("guest");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const id = await getUserId();
        setUserID(id || "guest");

        if (!id || id === "guest") {
          router.push("/sign_in");
          return;
        }

        // Fetch orders using correct API endpoint
        const response = await fetch(`/api/user/orders?customer_id=${encodeURIComponent(id)}`);
        if (response.ok) {
          const data = await response.json();
          // API returns array directly
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  const formatPrice = (price) => {
    const numPrice = Number(price);
    if (numPrice && !isNaN(numPrice) && numPrice > 0) {
      return `${Math.floor(numPrice).toLocaleString("vi-VN")}₫`;
    }
    return "0₫";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Get status class from DB Status value
  const getStatusClass = (status) => {
    return STATUS_MAP[status]?.class || "status-pending";
  };

  // Get status label from DB Status value
  const getStatusLabel = (status) => {
    return STATUS_MAP[status]?.label || status || "Chờ xác nhận";
  };

  // Filter orders by status - use 'Status' field from DB
  const filteredOrders =
    activeTab === "all"
      ? orders
      : orders.filter((o) => o.Status === activeTab);

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader color="#F47521" size={50} />
        <p className="loading-text">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h1 className="orders-title">Đơn hàng của tôi</h1>
      </div>

      {/* Tabs */}
      <div className="orders-tabs">
        {ORDER_TABS.map((tab) => (
          <button
            key={tab.id}
            className={`orders-tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <div className="orders-list">
          {filteredOrders.map((order) => (
            <div key={order.Order_ID} className="order-card">
              {/* Header */}
              <div className="order-card-header">
                <div className="order-card-info">
                  <span className="order-card-id">Đơn hàng #{order.Order_ID}</span>
                  <span className="order-card-date">{formatDate(order.Order_date || order.Order_Date)}</span>
                </div>
                <span className={`status ${getStatusClass(order.Status)}`}>
                  {getStatusLabel(order.Status)}
                </span>
              </div>

              {/* Footer */}
              <div className="order-card-footer">
                <div className="order-total">
                  <span className="order-total-label">Tổng tiền:</span>
                  <span className="order-total-value">{formatPrice(order.Total_price || order.Total_Amount)}</span>
                </div>
                <div className="order-actions">
                  <Link
                    href={`/homepage/order_managment/${order.Order_ID}`}
                    className="order-action-btn outline"
                  >
                    Chi tiết
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="orders-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          <h3>Chưa có đơn hàng</h3>
          <p>
            {activeTab === "all"
              ? "Bạn chưa có đơn hàng nào"
              : `Không có đơn hàng ${ORDER_TABS.find((t) => t.id === activeTab)?.label.toLowerCase()}`}
          </p>
          <Link href="/homepage" className="btn btn-primary" style={{ marginTop: "var(--space-lg)" }}>
            Mua sắm ngay
          </Link>
        </div>
      )}
    </div>
  );
}
