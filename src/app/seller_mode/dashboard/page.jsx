"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { getUserId } from "@/config/auth-client";
import { ClipLoader } from "react-spinners";
import LineGraph from "@/components/graph_dashboard/graph_dashboard";
import "./dashboard_seller.css";

export default function DashboardPage() {
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState({ name: "", image: "" });
  const [stats, setStats] = useState({
    totalOrders: 0,
    processingOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
  });
  const [bestSellers, setBestSellers] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [graphOption, setGraphOption] = useState("month");
  const [graphData, setGraphData] = useState([
    { label: "T1", sales: 0 },
    { label: "T2", sales: 0 },
    { label: "T3", sales: 0 },
    { label: "T4", sales: 0 },
    { label: "T5", sales: 0 },
    { label: "T6", sales: 0 },
  ]);

  const currentDate = new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    getUserId().then((id) => setUserId(id));
  }, []);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        // Fetch shop info
        const shopRes = await fetch(`/api/user/information?user_id=${userId}`);
        if (shopRes.ok) {
          const shopData = await shopRes.json();
          setShop({
            name: shopData.user?.Shop_name || "My Shop",
            image: shopData.user?.Shop_image || "/default-shop.png",
          });
        }

        // Fetch orders for stats
        const ordersRes = await fetch(`/api/seller/orders?seller_id=${userId}`);
        if (ordersRes.ok) {
          const orders = await ordersRes.json();
          setStats({
            totalOrders: orders.length,
            pendingOrders: orders.filter((o) => o.Status === "Waiting confirmation").length,
            processingOrders: orders.filter((o) => ["Packiging", "Shipping"].includes(o.Status)).length,
            completedOrders: orders.filter((o) => o.Status === "Complete").length,
          });
          // Get recent 5 orders
          setRecentOrders(orders.slice(0, 5));
        }

        // Fetch best sellers
        const bestRes = await fetch(`/api/seller/bestSeller?seller_id=${userId}`);
        if (bestRes.ok) {
          const bestData = await bestRes.json();
          setBestSellers(bestData.slice(0, 5));
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const handleGraphOption = (option) => {
    setGraphOption(option);
    // Mock data for different time periods
    if (option === "week") {
      setGraphData([
        { label: "T2", sales: 120 },
        { label: "T3", sales: 180 },
        { label: "T4", sales: 150 },
        { label: "T5", sales: 200 },
        { label: "T6", sales: 170 },
        { label: "T7", sales: 220 },
        { label: "CN", sales: 190 },
      ]);
    } else if (option === "month") {
      setGraphData([
        { label: "T1", sales: 100 },
        { label: "T2", sales: 150 },
        { label: "T3", sales: 200 },
        { label: "T4", sales: 120 },
        { label: "T5", sales: 180 },
        { label: "T6", sales: 250 },
      ]);
    } else {
      setGraphData([
        { label: "2020", sales: 800 },
        { label: "2021", sales: 1200 },
        { label: "2022", sales: 1500 },
        { label: "2023", sales: 1800 },
        { label: "2024", sales: 2200 },
      ]);
    }
  };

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
        <p className="seller-loading-text">Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-left">
          <div className="dashboard-avatar">
            <Image
              src={shop.image || "/default-shop.png"}
              alt={shop.name}
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
          <div>
            <h1 className="dashboard-welcome">Xin chào, {shop.name}!</h1>
            <p className="dashboard-date">{currentDate}</p>
          </div>
        </div>
        <Link href="/seller_mode/upload_product" className="seller-btn seller-btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Thêm sản phẩm
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="seller-stats-grid">
        <div className="seller-stat-card">
          <div className="seller-stat-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <span className="seller-stat-card-value">{stats.totalOrders}</span>
          <span className="seller-stat-card-label">Tổng đơn hàng</span>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-card-icon" style={{ backgroundColor: "#fef3c7", color: "#f59e0b" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <span className="seller-stat-card-value">{stats.pendingOrders}</span>
          <span className="seller-stat-card-label">Chờ xác nhận</span>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-card-icon" style={{ backgroundColor: "#dbeafe", color: "#3b82f6" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
          <span className="seller-stat-card-value">{stats.processingOrders}</span>
          <span className="seller-stat-card-label">Đang xử lý</span>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-card-icon" style={{ backgroundColor: "#dcfce7", color: "#22c55e" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <span className="seller-stat-card-value">{stats.completedOrders}</span>
          <span className="seller-stat-card-label">Hoàn thành</span>
        </div>
      </div>

      {/* Chart and Best Sellers */}
      <div className="dashboard-grid">
        {/* Sales Chart */}
        <div className="seller-card dashboard-chart">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Biểu đồ doanh số</h2>
            <div className="dashboard-chart-options">
              <button
                className={`dashboard-chart-btn ${graphOption === "week" ? "active" : ""}`}
                onClick={() => handleGraphOption("week")}
              >
                Tuần
              </button>
              <button
                className={`dashboard-chart-btn ${graphOption === "month" ? "active" : ""}`}
                onClick={() => handleGraphOption("month")}
              >
                Tháng
              </button>
              <button
                className={`dashboard-chart-btn ${graphOption === "year" ? "active" : ""}`}
                onClick={() => handleGraphOption("year")}
              >
                Năm
              </button>
            </div>
          </div>
          <div className="dashboard-chart-container">
            <LineGraph salesData={graphData} />
          </div>
        </div>

        {/* Best Sellers */}
        <div className="seller-card dashboard-bestsellers">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Sản phẩm bán chạy</h2>
            <Link href="/seller_mode/product_list" className="seller-btn seller-btn-ghost seller-btn-sm">
              Xem tất cả
            </Link>
          </div>
          <div className="dashboard-bestsellers-list">
            {bestSellers.length > 0 ? (
              bestSellers.map((product, index) => (
                <Link
                  key={product.Product_ID || index}
                  href={`/seller_mode/product_list/${product.Product_ID}`}
                  className="dashboard-bestseller-item"
                >
                  <span className="dashboard-bestseller-rank">{index + 1}</span>
                  <div className="dashboard-bestseller-image">
                    <Image
                      src={product.First_Image || product.Image_url || "/product_1.webp"}
                      alt={product.Product_title}
                      fill
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className="dashboard-bestseller-info">
                    <p className="dashboard-bestseller-name">{product.Product_title}</p>
                    <p className="dashboard-bestseller-sales">
                      Đã bán: {product.Total_Sold || product.TotalOrder || 0}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="seller-empty">
                <p className="seller-empty-text">Chưa có sản phẩm bán chạy</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="seller-card dashboard-orders">
        <div className="seller-card-header">
          <h2 className="seller-card-title">Đơn hàng gần đây</h2>
          <Link href="/seller_mode/order_management" className="seller-btn seller-btn-ghost seller-btn-sm">
            Xem tất cả
          </Link>
        </div>
        {recentOrders.length > 0 ? (
          <div className="seller-table-container">
            <table className="seller-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Ngày đặt</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const status = getStatusBadge(order.Status);
                  return (
                    <tr key={order.Order_ID}>
                      <td>#{order.Order_ID}</td>
                      <td>{order.FName ? `${order.FName} ${order.LName}` : "Khách hàng"}</td>
                      <td>{new Date(order.Order_date).toLocaleDateString("vi-VN")}</td>
                      <td>{formatPrice(order.Total_price)}</td>
                      <td>
                        <span className={`seller-badge ${status.class}`}>{status.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="seller-empty">
            <p className="seller-empty-text">Chưa có đơn hàng nào</p>
          </div>
        )}
      </div>
    </div>
  );
}
