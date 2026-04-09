"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getUserId } from "@/config/auth-client";
import "./navbar_seller.css";

export default function NavbarSeller() {
  const router = useRouter();
  const pathname = usePathname();
  const [shopInfo, setShopInfo] = useState({ name: "", image: "" });
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const fetchShopInfo = async () => {
      try {
        const userId = await getUserId();
        if (userId) {
          const res = await fetch(`/api/user/information?user_id=${userId}`);
          if (res.ok) {
            const data = await res.json();
            setShopInfo({
              name: data.user?.Shop_name || "My Shop",
              image: data.user?.Shop_image || "/default-shop.png",
            });
          }
        }
      } catch (err) {
        console.error("Error fetching shop info:", err);
      }
    };
    fetchShopInfo();
  }, []);

  const menuItems = [
    {
      id: "dashboard",
      label: "Tổng quan",
      path: "/seller_mode/dashboard",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      ),
    },
    {
      id: "products",
      label: "Sản phẩm",
      path: "/seller_mode/product_list",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
    },
    {
      id: "orders",
      label: "Đơn hàng",
      path: "/seller_mode/order_management",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      ),
    },
    {
      id: "settings",
      label: "Cài đặt",
      path: "/seller_mode/setting",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
    },
  ];

  const isActive = (path) => {
    if (path === "/seller_mode/product_list") {
      return pathname.startsWith("/seller_mode/product_list") || pathname === "/seller_mode/upload_product";
    }
    if (path === "/seller_mode/order_management") {
      return pathname.startsWith("/seller_mode/order_management") || 
             pathname.startsWith("/seller_mode/waiting_confirm_order") ||
             pathname.startsWith("/seller_mode/view_order");
    }
    return pathname === path;
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        className="seller-sidebar-toggle"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="seller-sidebar-overlay"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`seller-sidebar ${isMobileOpen ? "open" : ""}`}>
        {/* Logo */}
        <div className="seller-sidebar-logo">
          <Link href="/homepage">
            <Image
              src="/logo-no-background.png"
              alt="MyAnimeShop"
              width={140}
              height={35}
              priority
            />
          </Link>
          <span className="seller-sidebar-badge">Seller</span>
        </div>

        {/* Shop Info */}
        <div className="seller-sidebar-shop">
          <div className="seller-sidebar-shop-avatar">
            <Image
              src={shopInfo.image || "/default-shop.png"}
              alt={shopInfo.name}
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
          <div className="seller-sidebar-shop-info">
            <p className="seller-sidebar-shop-name">{shopInfo.name}</p>
            <span className="seller-sidebar-shop-status">
              <span className="status-dot"></span>
              Đang hoạt động
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="seller-sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              href={item.path}
              className={`seller-sidebar-item ${isActive(item.path) ? "active" : ""}`}
              onClick={() => setIsMobileOpen(false)}
            >
              <span className="seller-sidebar-item-icon">{item.icon}</span>
              <span className="seller-sidebar-item-label">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Quick Actions */}
        <div className="seller-sidebar-actions">
          <Link href="/seller_mode/upload_product" className="seller-sidebar-add-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm sản phẩm
          </Link>
        </div>

        {/* Footer */}
        <div className="seller-sidebar-footer">
          <Link href="/homepage" className="seller-sidebar-back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Về trang chủ
          </Link>
        </div>
      </aside>
    </>
  );
}
