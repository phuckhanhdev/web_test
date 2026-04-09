"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import ProductComment from "@/components/product_comment/product_comment";
import "./order_detail.css";

const FALLBACK_IMAGE = "/product_1.webp";

// Map DB Status enum to timeline steps (in order)
const STATUS_STEPS = ["Waiting confirmation", "Packiging", "Shipping", "Complete"];

// Map DB Status to display labels and CSS classes
const STATUS_MAP = {
  "Waiting confirmation": { label: "Chờ xác nhận", class: "status-pending" },
  "Packiging": { label: "Đang xử lý", class: "status-processing" },
  "Shipping": { label: "Đang giao", class: "status-shipped" },
  "Complete": { label: "Đã giao", class: "status-completed" },
  "Reject": { label: "Đã hủy", class: "status-cancelled" },
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.order_id;

  const [userID, setUserID] = useState("guest");
  const [order, setOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const id = await getUserId();
        setUserID(id || "guest");

        if (!id || id === "guest") {
          router.push("/sign_in");
          return;
        }

        // Fetch order details using correct API endpoint
        const response = await fetch(`/api/user/order?order_id=${orderId}`);
        if (response.ok) {
          const data = await response.json();
          // API returns { status, body: { order, order_items } }
          if (data.body) {
            setOrder(data.body.order);
            setOrderItems(data.body.order_items || []);
          }
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId, router]);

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
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Get step status for timeline display
  const getStepStatus = (step) => {
    if (!order) return "";
    const currentStatus = order.Status || "Waiting confirmation";
    const currentIndex = STATUS_STEPS.indexOf(currentStatus);
    const stepIndex = STATUS_STEPS.indexOf(step);
    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "active";
    return "";
  };

  // Get status label from DB Status value
  const getStatusLabel = (status) => {
    return STATUS_MAP[status]?.label || status || "Chờ xác nhận";
  };

  // Get status CSS class from DB Status value
  const getStatusClass = (status) => {
    return STATUS_MAP[status]?.class || "status-pending";
  };

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader color="#F47521" size={50} />
        <p className="loading-text">Đang tải...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="empty-state">
        <h3>Không tìm thấy đơn hàng</h3>
        <p>Đơn hàng bạn tìm kiếm không tồn tại</p>
        <Link href="/homepage/order_managment" className="btn btn-primary">
          Xem đơn hàng
        </Link>
      </div>
    );
  }

  // Use Total_price from DB as subtotal (already calculated by trigger from order items)
  const subtotal = Number(order.Total_price) || orderItems.reduce((sum, item) => {
    return sum + (Number(item.Final_price || item.Original_price) || 0);
  }, 0);
  // Calculate shipping: free if subtotal >= 500k, otherwise 30k (same as checkout logic)
  const shipping = subtotal >= 500000 ? 0 : 30000;
  const total = subtotal + shipping;

  return (
    <div className="order-detail-page">
      {/* Header */}
      <div className="order-detail-header">
        <button className="order-detail-back" onClick={() => router.back()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Quay lại
        </button>
        <h1 className="order-detail-title">Đơn hàng #{order.Order_ID}</h1>
        <span className={`status ${getStatusClass(order.Status)}`}>
          {getStatusLabel(order.Status)}
        </span>
      </div>

      <div className="order-detail-grid">
        {/* Main Content */}
        <div>
          {/* Status Timeline */}
          <div className="order-detail-section">
            <h2 className="order-detail-section-title">Trạng thái đơn hàng</h2>
            <div className="order-timeline">
              <div className={`order-timeline-step ${getStepStatus("Waiting confirmation")}`}>
                <div className="order-timeline-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 11l3 3L22 4" />
                  </svg>
                </div>
                <span className="order-timeline-label">Đã đặt hàng</span>
              </div>
              <div className={`order-timeline-step ${getStepStatus("Packiging")}`}>
                <div className="order-timeline-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  </svg>
                </div>
                <span className="order-timeline-label">Đang xử lý</span>
              </div>
              <div className={`order-timeline-step ${getStepStatus("Shipping")}`}>
                <div className="order-timeline-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                </div>
                <span className="order-timeline-label">Đang giao</span>
              </div>
              <div className={`order-timeline-step ${getStepStatus("Complete")}`}>
                <div className="order-timeline-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span className="order-timeline-label">Đã giao</span>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="order-detail-section">
            <h2 className="order-detail-section-title">Sản phẩm ({orderItems.length})</h2>
            <div className="order-detail-items">
              {orderItems.map((item, idx) => (
                <div key={`${item.Product_ID}-${item.Option_number}-${idx}`} className="order-detail-item">
                  <div
                    className="order-detail-item-image"
                    onClick={() => router.push(`/homepage/${item.Product_ID}`)}
                  >
                    <Image
                      src={item.Image_url || FALLBACK_IMAGE}
                      alt={item.Product_title || "Sản phẩm"}
                      width={100}
                      height={100}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className="order-detail-item-info">
                    <p className="order-detail-item-title">
                      {item.Product_title || `Sản phẩm #${item.Product_ID}`}
                    </p>
                    {item.Option_name && (
                      <p className="order-detail-item-option">{item.Option_name}</p>
                    )}
                    <p className="order-detail-item-qty">Số lượng: {item.Quantity || 1}</p>
                  </div>
                  <p className="order-detail-item-price">{formatPrice(item.Original_price || item.Final_price)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Info */}
          <div className="order-detail-section">
            <h2 className="order-detail-section-title">Thông tin giao hàng</h2>
            <div className="order-shipping-info">
              <div className="order-shipping-row">
                <span className="order-shipping-label">Địa chỉ:</span>
                <span className="order-shipping-value">{order.Address || "N/A"}</span>
              </div>
              <div className="order-shipping-row">
                <span className="order-shipping-label">Ngày đặt:</span>
                <span className="order-shipping-value">{formatDate(order.Order_date)}</span>
              </div>
            </div>
          </div>

          {/* Comments Section - Only for completed orders */}
          {order.Status === "Complete" && (
            <div className="order-detail-section">
              <h2 className="order-detail-section-title">Đánh giá sản phẩm</h2>
              <div className="order-comments-container">
                {orderItems.map((item, idx) => (
                  <div key={`${item.Product_ID}-${item.Option_number}-${idx}`} className="order-comment-item-wrapper">
                    <ProductComment 
                      productId={item.Product_ID} 
                      userID={userID}
                      orderItem={item}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary Sidebar */}
        <div className="order-detail-summary">
          <h2 className="order-detail-summary-title">Tóm tắt đơn hàng</h2>
          
          <div className="order-detail-summary-row">
            <span className="order-detail-summary-label">Tạm tính</span>
            <span className="order-detail-summary-value">{formatPrice(subtotal)}</span>
          </div>
          
          <div className="order-detail-summary-row">
            <span className="order-detail-summary-label">Phí vận chuyển</span>
            <span className="order-detail-summary-value">
              {shipping === 0 ? "Miễn phí" : formatPrice(shipping)}
            </span>
          </div>
          
          <div className="order-detail-summary-total">
            <span className="order-detail-summary-label">Tổng cộng</span>
            <span className="order-detail-summary-value">{formatPrice(total)}</span>
          </div>

          <div className="order-detail-actions">
            <Link href="/homepage/order_managment" className="btn btn-outline btn-full">
              Xem tất cả đơn hàng
            </Link>
            <Link href="/homepage" className="btn btn-primary btn-full">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
