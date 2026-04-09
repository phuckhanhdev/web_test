"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getUserId, getCurrentUser } from "@/config/auth-client";
import {
  KnockProvider,
  KnockFeedProvider,
  NotificationIconButton,
  NotificationFeedPopover,
} from "@knocklabs/react";
import "@knocklabs/react/dist/index.css";
import "./navbar_user.css";

const CATEGORIES = [
  { id: 1, name: "Mô hình", slug: "mo-hinh" },
  { id: 2, name: "Trang phục", slug: "trang-phuc" },
  { id: 3, name: "Dụng cụ học tập", slug: "dung-cu-hoc-tap" },
  { id: 4, name: "Trang sức", slug: "trang-suc" },
  { id: 5, name: "Văn phòng phẩm", slug: "van-phong-pham" },
  { id: 6, name: "Đồng hồ", slug: "dong-ho" },
  { id: 7, name: "Phụ kiện đầu", slug: "phu-kien-dau" },
  { id: 8, name: "Gối - thú nhồi bông", slug: "goi-thu-nhoi-bong" },
  { id: 9, name: "Mũ nón", slug: "mu-non" },
  { id: 10, name: "Sách, đĩa", slug: "sach-dia" },
];

export default function NavbarUser() {
  const router = useRouter();
  const [userID, setUserID] = useState("");
  const [user, setUser] = useState(null);
  const [isSeller, setIsSeller] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [knockToken, setKnockToken] = useState(null);
  const [isNotifVisible, setIsNotifVisible] = useState(false);
  const notifButtonRef = useRef(null);
  const userDropdownRef = useRef(null);
  const categoryDropdownRef = useRef(null);

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      const id = await getUserId();
      setUserID(id);

      if (id && id !== "guest") {
        try {
          // Get Knock token
          const tokenRes = await fetch("/api/knock/token", { credentials: "include" });
          if (tokenRes.ok) {
            const tokenData = await tokenRes.json();
            setKnockToken(tokenData.token || null);
          }

          // Get user info
          const userRes = await fetch(`/api/user/information?user_id=${encodeURIComponent(id)}`);
          if (userRes.ok) {
            const userData = await userRes.json();
            setUser(userData.user);

            // Check if seller
            const sellerRes = await fetch(`/api/seller/information?seller_id=${encodeURIComponent(id)}`);
            setIsSeller(sellerRes.ok);
          }
        } catch (error) {
          console.error("Error fetching user:", error);
        }
      }
    };

    fetchUser();
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setShowUserDropdown(false);
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setShowCategoryDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/homepage/search_result/${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleSignOut = async () => {
    try {
      const { logout } = await import("@/config/auth-client");
      await logout();
      router.push("/sign_in");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const navContent = (
    <header>
      {/* Promo Banner */}
      <div className="navbar-promo">
        MyAnimeShop | Miễn phí vận chuyển cho đơn hàng từ 500.000₫
      </div>

      {/* Main Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          {/* Top Row */}
          <div className="navbar-top">
            {/* Mobile Menu Button */}
            <button className="navbar-menu-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            </button>

            {/* Logo */}
            <div className="navbar-logo" onClick={() => router.push("/homepage")}>
              <Image
                src="/logo-no-background.png"
                alt="MyAnimeShop"
                width={140}
                height={40}
                priority
              />
            </div>

            {/* Search */}
            <form className="navbar-search" onSubmit={handleSearch}>
              <input
                type="text"
                className="navbar-search-input"
                placeholder="Bạn đang tìm gì?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="navbar-search-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
              </button>
            </form>

            {/* Actions */}
            <div className="navbar-actions">
              {userID && userID !== "guest" ? (
                <>
                  {/* Wishlist */}
                  <button
                    className="navbar-action-btn"
                    onClick={() => router.push("/homepage/like_product")}
                    title="Sản phẩm yêu thích"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>

                  {/* Cart */}
                  <button
                    className="navbar-action-btn"
                    onClick={() => router.push("/homepage/cart")}
                    title="Giỏ hàng"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                  </button>

                  {/* Notifications */}
                  <div ref={notifButtonRef}>
                    <NotificationIconButton
                      onClick={() => setIsNotifVisible(!isNotifVisible)}
                    />
                  </div>
                  <NotificationFeedPopover
                    buttonRef={notifButtonRef}
                    isVisible={isNotifVisible}
                    onClose={() => setIsNotifVisible(false)}
                  />

                  {/* User Menu */}
                  <div className="navbar-user" ref={userDropdownRef}>
                    <button
                      className="navbar-user-btn"
                      onClick={() => setShowUserDropdown(!showUserDropdown)}
                    >
                      <div className="navbar-avatar">
                        <Image
                          src={user?.Shop_image || "/user_icon.png"}
                          alt="User"
                          width={36}
                          height={36}
                        />
                      </div>
                    </button>

                    {showUserDropdown && (
                      <div className="navbar-dropdown">
                        <Link href="/homepage/user_information" className="navbar-dropdown-item">
                          Thông tin tài khoản
                        </Link>
                        <Link href="/homepage/order_managment" className="navbar-dropdown-item">
                          Đơn hàng của tôi
                        </Link>
                        <div className="navbar-dropdown-divider" />
                        {isSeller ? (
                          <button
                            className="navbar-dropdown-item"
                            onClick={() => router.push("/seller_mode/dashboard")}
                          >
                            Quản lý cửa hàng
                          </button>
                        ) : (
                          <button
                            className="navbar-dropdown-item"
                            onClick={() => router.push("/register_for_sales_account")}
                          >
                            Trở thành người bán
                          </button>
                        )}
                        <div className="navbar-dropdown-divider" />
                        <button className="navbar-dropdown-item" onClick={handleSignOut}>
                          Đăng xuất
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="navbar-auth">
                  <button
                    className="navbar-auth-btn login"
                    onClick={() => router.push("/sign_in")}
                  >
                    Đăng nhập
                  </button>
                  <button
                    className="navbar-auth-btn signup"
                    onClick={() => router.push("/sign_up_1")}
                  >
                    Đăng ký
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Nav */}
          <div className="navbar-bottom">
            <Link href="/homepage" className="navbar-nav-link">
              Trang chủ
            </Link>

            {/* Categories Dropdown */}
            <div className="navbar-category-dropdown" ref={categoryDropdownRef}>
              <button
                className="navbar-category-btn"
                onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
              >
                Danh mục
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {showCategoryDropdown && (
                <div className="navbar-category-menu">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category.id}
                      className="navbar-category-item"
                      onClick={() => {
                        router.push(`/homepage/category/${category.id}`);
                        setShowCategoryDropdown(false);
                      }}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link href="/homepage/products" className="navbar-nav-link">
              Tất cả sản phẩm
            </Link>
            <Link href="/introduction" className="navbar-nav-link">
              Giới thiệu
            </Link>
            <Link href="/contact" className="navbar-nav-link">
              Liên hệ
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );

  // Wrap with Knock providers if user is logged in
  const feedChannelId = process.env.NEXT_PUBLIC_KNOCK_FEED_CHANNEL_ID;
  const apiKey = process.env.NEXT_PUBLIC_KNOCK_API_KEY;

  if (userID && userID !== "guest" && feedChannelId && apiKey) {
    const providerProps = {
      apiKey,
      userId: userID,
    };

    if (knockToken) {
      providerProps.userToken = knockToken;
    }

    return (
      <KnockProvider {...providerProps}>
        <KnockFeedProvider feedId={feedChannelId}>
          {navContent}
        </KnockFeedProvider>
      </KnockProvider>
    );
  }

  return navContent;
}
