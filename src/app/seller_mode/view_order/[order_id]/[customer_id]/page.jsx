"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import Image from "next/image";
import Link from "next/link";
import "./view_order.css";

export default function ViewOrderPage({ params }) {
  const router = useRouter();
  const { customer_id, order_id } = params;
  const [loading, setLoading] = useState(true);
  const [orderDetails, setOrderDetails] = useState(null);
  const [userInfo, setUserInfo] = useState({ name: "", phone: "" });
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/user/order?order_id=${order_id}`);
        if (res.ok) {
          const data = await res.json();
          const order = data.body.order;
          const orderItems = data.body.order_items;
          
          // Customer info now comes from JOIN with USER table
          setUserInfo({
            name: order.Customer_name || `${order.Customer_FName || ''} ${order.Customer_LName || ''}`.trim() || "N/A",
            phone: order.Customer_phone_number || "N/A",
          });
          setAddress(order.Address);
          setNote(order.Note || "Không có ghi chú");
          
          // Fetch product details for each item
          const enrichedItems = await Promise.all(
            orderItems.map(async (item) => {
              try {
                const productRes = await fetch(`/api/user/product?product_id=${item.Product_ID}`);
                if (productRes.ok) {
                  const productData = await productRes.json();
                  return { ...item, productDetails: productData };
                }
              } catch (e) {
                console.error("Error fetching product:", e);
              }
              return item;
            })
          );
          
          setOrderDetails({ ...order, orderItems: enrichedItems });
        }
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrder();
  }, [order_id]);

  const formatPrice = (price) => {
    return Math.floor(Number(price) || 0).toLocaleString("vi-VN") + "₫";
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      "Waiting confirmation": { label: "Chờ xác nhận", class: "seller-badge-pending" },
      "Packiging": { label: "Đang đóng gói", class: "seller-badge-processing" },
      "Shipping": { label: "Đang giao", class: "seller-badge-shipping" },
      "Complete": { label: "Hoàn thành", class: "seller-badge-complete" },
      "Reject": { label: "Đã hủy", class: "seller-badge-cancelled" },
    };
    return statusMap[status] || { label: status, class: "seller-badge-pending" };
  };

  if (loading) {
    return (
      <div className="seller-loading">
        <ClipLoader color="#F47521" size={40} />
        <p className="seller-loading-text">Đang tải đơn hàng...</p>
      </div>
    );
  }

  const status = getStatusBadge(orderDetails?.Status);

  return (
    <div className="view-order-page">
      {/* Header */}
      <div className="seller-page-header">
        <div>
          <h1 className="seller-page-title">Chi tiết đơn hàng #{order_id}</h1>
          <p className="seller-page-subtitle">
            {orderDetails?.Order_date && new Date(orderDetails.Order_date).toLocaleDateString("vi-VN")}
          </p>
        </div>
        <span className={`seller-badge ${status.class}`}>{status.label}</span>
      </div>

      <div className="view-order-grid">
        {/* Customer Info */}
        <div className="seller-card">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Thông tin khách hàng</h2>
          </div>
          <div className="view-order-customer">
            <div className="view-order-customer-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <div>
                <span className="view-order-label">Tên khách hàng</span>
                <span className="view-order-value">{userInfo.name || "N/A"}</span>
              </div>
            </div>
            <div className="view-order-customer-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <div>
                <span className="view-order-label">Số điện thoại</span>
                <span className="view-order-value">{userInfo.phone || "N/A"}</span>
              </div>
            </div>
            <div className="view-order-customer-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <span className="view-order-label">Địa chỉ giao hàng</span>
                <span className="view-order-value">{address || "N/A"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Info */}
        <div className="seller-card">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Thông tin đơn hàng</h2>
          </div>
          <div className="view-order-info">
            <div className="view-order-info-row">
              <span className="view-order-label">Mã đơn hàng</span>
              <span className="view-order-value">#{order_id}</span>
            </div>
            <div className="view-order-info-row">
              <span className="view-order-label">Ngày đặt</span>
              <span className="view-order-value">
                {orderDetails?.Order_date && new Date(orderDetails.Order_date).toLocaleDateString("vi-VN")}
              </span>
            </div>
            <div className="view-order-info-row">
              <span className="view-order-label">Dự kiến giao</span>
              <span className="view-order-value">
                {orderDetails?.Expected_delivery_date 
                  ? new Date(orderDetails.Expected_delivery_date).toLocaleDateString("vi-VN")
                  : "Chưa xác định"}
              </span>
            </div>
            <div className="view-order-info-row">
              <span className="view-order-label">Khuyến mãi</span>
              <span className="view-order-value">
                {orderDetails?.DiscountType === "Discount"
                  ? `Giảm ${Math.floor(orderDetails.Discount_percentage)}%`
                  : orderDetails?.DiscountType === "Freeship"
                  ? "Freeship"
                  : "Không có"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="seller-card" style={{ marginTop: "24px" }}>
        <div className="seller-card-header">
          <h2 className="seller-card-title">Sản phẩm đặt hàng</h2>
        </div>
        <div className="seller-table-container">
          <table className="seller-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Tùy chọn</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {orderDetails?.orderItems?.map((item, index) => (
                <tr key={index}>
                  <td>
                    <div className="view-order-product">
                      <div className="view-order-product-image">
                        <Image
                          src={item.productDetails?.images?.[0]?.Image_url || item.Image_url || "/product_1.webp"}
                          alt={item.productDetails?.Product_title || "Product"}
                          fill
                          style={{ objectFit: "cover" }}
                        />
                      </div>
                      <span className="view-order-product-name">
                        {item.productDetails?.Product_title || item.Product_title || `Sản phẩm #${item.Product_ID}`}
                      </span>
                    </div>
                  </td>
                  <td>
                    {item.productDetails?.options?.[item.Option_number]?.Option_name || item.Option_name || "-"}
                  </td>
                  <td>{formatPrice(item.Original_price)}</td>
                  <td>{item.Quantity}</td>
                  <td className="view-order-price">{formatPrice(item.Final_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Note & Total */}
      <div className="view-order-footer" style={{ marginTop: "24px" }}>
        <div className="seller-card view-order-note">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Ghi chú từ khách hàng</h2>
          </div>
          <p className="view-order-note-text">{note}</p>
        </div>

        <div className="seller-card view-order-summary">
          <div className="view-order-summary-row">
            <span>Tạm tính</span>
            <span>{formatPrice(orderDetails?.Total_price)}</span>
          </div>
          <div className="view-order-summary-row">
            <span>Phí vận chuyển</span>
            <span>{Number(orderDetails?.Total_price) >= 500000 ? "Miễn phí" : formatPrice(30000)}</span>
          </div>
          <div className="view-order-summary-row view-order-total">
            <span>Tổng cộng</span>
            <span>{formatPrice(Number(orderDetails?.Total_price) + (Number(orderDetails?.Total_price) >= 500000 ? 0 : 30000))}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="view-order-actions">
        <button
          className="seller-btn seller-btn-secondary"
          onClick={() => router.push("/seller_mode/order_management")}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Quay lại
        </button>
      </div>
    </div>
  );
}
