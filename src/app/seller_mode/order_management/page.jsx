"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getUserId } from "@/config/auth-client";
import { Knock } from "@knocklabs/node";
import "./order_management.css";

const ORDER_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "Waiting confirmation", label: "Chờ xác nhận" },
  { id: "Packiging", label: "Đang đóng gói" },
  { id: "Shipping", label: "Đang giao" },
  { id: "Complete", label: "Hoàn thành" },
  { id: "Reject", label: "Đã hủy" },
];

export default function OrderManagementPage() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [editingOrder, setEditingOrder] = useState(null);
  const [editData, setEditData] = useState({});
  const knockClient = new Knock(process.env.NEXT_PUBLIC_KNOCK_SECRET);

  useEffect(() => {
    getUserId().then((id) => setUserId(id));
  }, []);

  const fetchOrders = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/seller/orders?seller_id=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.sort((a, b) => new Date(b.Order_date) - new Date(a.Order_date)));
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchOrders();
    }
  }, [userId]);

  const filteredOrders = activeTab === "all" 
    ? orders 
    : orders.filter((o) => o.Status === activeTab);

  const formatPrice = (price) => {
    return Math.floor(Number(price) || 0).toLocaleString("vi-VN") + "₫";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("vi-VN");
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

  const handleAcceptOrder = async (order) => {
    try {
      const res = await fetch("/api/seller/order", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Order_ID: order.Order_ID,
          Status: "Packiging",
          Expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        }),
      });

      if (res.ok) {
        toast.success("Đã xác nhận đơn hàng!");
        await knockClient.workflows.trigger("confirmorder", {
          recipients: [order.Customer_ID],
          actor: userId,
        });
        fetchOrders();
      } else {
        toast.error("Không thể xác nhận đơn hàng");
      }
    } catch (error) {
      console.error("Error accepting order:", error);
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleRejectOrder = async (orderId) => {
    if (!confirm("Bạn có chắc muốn từ chối đơn hàng này?")) return;
    
    try {
      const res = await fetch("/api/seller/order", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Order_ID: orderId }),
      });

      if (res.ok) {
        toast.success("Đã từ chối đơn hàng");
        fetchOrders();
      } else {
        toast.error("Không thể từ chối đơn hàng");
      }
    } catch (error) {
      console.error("Error rejecting order:", error);
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleStartEdit = (order) => {
    setEditingOrder(order.Order_ID);
    setEditData({
      Status: order.Status,
      Expected_delivery_date: order.Expected_delivery_date 
        ? new Date(order.Expected_delivery_date).toISOString().split("T")[0]
        : "",
    });
  };

  const handleCancelEdit = () => {
    setEditingOrder(null);
    setEditData({});
  };

  const handleSaveEdit = async (order) => {
    try {
      const res = await fetch("/api/seller/order", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Order_ID: order.Order_ID,
          Status: editData.Status,
          Expected_delivery_date: editData.Expected_delivery_date,
        }),
      });

      if (res.ok) {
        toast.success("Đã cập nhật đơn hàng!");
        await knockClient.workflows.trigger("updateproduct", {
          recipients: [order.Customer_ID],
          actor: userId,
        });
        setEditingOrder(null);
        setEditData({});
        fetchOrders();
      } else {
        toast.error("Không thể cập nhật đơn hàng");
      }
    } catch (error) {
      console.error("Error updating order:", error);
      toast.error("Có lỗi xảy ra");
    }
  };

  if (loading) {
    return (
      <div className="seller-loading">
        <ClipLoader color="#F47521" size={40} />
        <p className="seller-loading-text">Đang tải đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <ToastContainer position="bottom-right" autoClose={2000} />
      
      {/* Header */}
      <div className="seller-page-header">
        <div>
          <h1 className="seller-page-title">Quản lý đơn hàng</h1>
          <p className="seller-page-subtitle">Tổng cộng {orders.length} đơn hàng</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="seller-tabs">
        {ORDER_TABS.map((tab) => {
          const count = tab.id === "all" 
            ? orders.length 
            : orders.filter((o) => o.Status === tab.id).length;
          return (
            <button
              key={tab.id}
              className={`seller-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {count > 0 && <span className="orders-tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      {filteredOrders.length > 0 ? (
        <div className="seller-card">
          <div className="seller-table-container">
            <table className="seller-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Ngày đặt</th>
                  <th>Dự kiến giao</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const status = getStatusBadge(order.Status);
                  const isEditing = editingOrder === order.Order_ID;
                  const isPending = order.Status === "Waiting confirmation";
                  const isCompleted = order.Status === "Complete" || order.Status === "Reject";

                  return (
                    <tr key={order.Order_ID}>
                      <td>
                        <span className="orders-id">#{order.Order_ID}</span>
                      </td>
                      <td>
                        <div className="orders-customer">
                          <span className="orders-customer-name">
                            {order.FName ? `${order.FName} ${order.LName}` : "Khách hàng"}
                          </span>
                        </div>
                      </td>
                      <td>{formatDate(order.Order_date)}</td>
                      <td>
                        {isEditing ? (
                          <input
                            type="date"
                            className="seller-form-input orders-date-input"
                            value={editData.Expected_delivery_date}
                            onChange={(e) => setEditData({ ...editData, Expected_delivery_date: e.target.value })}
                          />
                        ) : (
                          formatDate(order.Expected_delivery_date)
                        )}
                      </td>
                      <td className="orders-price">{formatPrice(order.Total_price)}</td>
                      <td>
                        {isEditing ? (
                          <select
                            className="seller-form-select orders-status-select"
                            value={editData.Status}
                            onChange={(e) => setEditData({ ...editData, Status: e.target.value })}
                          >
                            <option value="Packiging">Đang đóng gói</option>
                            <option value="Shipping">Đang giao</option>
                            <option value="Complete">Hoàn thành</option>
                          </select>
                        ) : (
                          <span className={`seller-badge ${status.class}`}>{status.label}</span>
                        )}
                      </td>
                      <td>
                        <div className="seller-table-actions">
                          {isPending ? (
                            <>
                              <button
                                className="seller-btn seller-btn-primary seller-btn-sm"
                                onClick={() => handleAcceptOrder(order)}
                              >
                                Xác nhận
                              </button>
                              <button
                                className="seller-btn seller-btn-secondary seller-btn-sm"
                                onClick={() => router.push(`/seller_mode/view_order/${order.Order_ID}/${order.Customer_ID}`)}
                              >
                                Xem
                              </button>
                              <button
                                className="orders-reject-btn"
                                onClick={() => handleRejectOrder(order.Order_ID)}
                              >
                                Từ chối
                              </button>
                            </>
                          ) : isEditing ? (
                            <>
                              <button
                                className="seller-btn seller-btn-primary seller-btn-sm"
                                onClick={() => handleSaveEdit(order)}
                              >
                                Lưu
                              </button>
                              <button
                                className="seller-btn seller-btn-secondary seller-btn-sm"
                                onClick={handleCancelEdit}
                              >
                                Hủy
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="seller-btn seller-btn-secondary seller-btn-sm"
                                onClick={() => router.push(`/seller_mode/view_order/${order.Order_ID}/${order.Customer_ID}`)}
                              >
                                Xem
                              </button>
                              {!isCompleted && (
                                <button
                                  className="seller-btn seller-btn-ghost seller-btn-sm"
                                  onClick={() => handleStartEdit(order)}
                                >
                                  Sửa
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="seller-card">
          <div className="seller-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <h3 className="seller-empty-title">Không có đơn hàng</h3>
            <p className="seller-empty-text">
              {activeTab === "all" 
                ? "Chưa có đơn hàng nào" 
                : `Không có đơn hàng "${ORDER_TABS.find(t => t.id === activeTab)?.label}"`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
