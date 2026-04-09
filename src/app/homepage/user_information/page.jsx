"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getUserId } from "@/config/auth-client";
import "./user_infor.css";

const FALLBACK_AVATAR = "/user_icon.png";

export default function UserInformationPage() {
  const router = useRouter();
  const [userID, setUserID] = useState("guest");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    email: "",
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const id = await getUserId();
        setUserID(id);

        if (!id || id === "guest") {
          router.push("/sign_in");
          return;
        }

        const response = await fetch(`/api/user/information?user_id=${encodeURIComponent(id)}`);
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          if (data.user) {
            // Map database fields to form fields
            // Database returns: FName, LName, Phone_Number, Email
            setFormData({
              firstName: data.user.FName || "",
              lastName: data.user.LName || "",
              phone: data.user.Phone_Number || "",
              address: data.address?.[0]?.Address || "",
              email: data.user.Email || "",
            });
          }
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // API expects: User_ID, Phone_Number, FName, LName, Date_of_birth
      const response = await fetch("/api/user/information", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          User_ID: userID,
          Phone_Number: formData.phone,
          FName: formData.firstName,
          LName: formData.lastName,
          Date_of_birth: user?.Date_of_birth || null,
        }),
      });

      if (response.ok) {
        toast.success("Cập nhật thông tin thành công!");
      } else {
        toast.error("Không thể cập nhật thông tin");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Có lỗi xảy ra");
    } finally {
      setSaving(false);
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

  const avatarSrc = avatarError ? FALLBACK_AVATAR : (user?.Shop_image || FALLBACK_AVATAR);
  const fullName = `${formData.firstName} ${formData.lastName}`.trim();

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader color="#F47521" size={50} />
        <p className="loading-text">Đang tải...</p>
      </div>
    );
  }

  return (
    <>
      <ToastContainer position="bottom-right" autoClose={2000} />
      <div className="user-page">
        <div className="user-header">
          <h1 className="user-title">Tài khoản của tôi</h1>
        </div>

        <div className="user-grid">
          {/* Sidebar */}
          <aside className="user-sidebar">
            <div className="user-avatar-section">
              <div className="user-avatar">
                <Image
                  src={avatarSrc}
                  alt="Avatar"
                  width={120}
                  height={120}
                  onError={() => setAvatarError(true)}
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div>
                <p className="user-avatar-name">{fullName || "Chưa cập nhật"}</p>
                <p className="user-avatar-email">{formData.email}</p>
              </div>
            </div>

            <nav className="user-menu">
              <button className="user-menu-item active">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>Thông tin cá nhân</span>
              </button>
              
              <Link href="/homepage/order_managment" className="user-menu-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <span>Đơn hàng</span>
              </Link>
              
              <Link href="/homepage/like_product" className="user-menu-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span>Yêu thích</span>
              </Link>
              
              <button className="user-menu-item" onClick={handleSignOut}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Đăng xuất</span>
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div className="user-content">
            <h2 className="user-content-title">Thông tin cá nhân</h2>

            <form onSubmit={handleSubmit}>
              <div className="user-form-grid">
                <div className="form-group">
                  <label className="form-label">Họ</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Nhập họ"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Tên</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Nhập tên"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Số điện thoại</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Nhập số điện thoại"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={formData.email}
                    disabled
                    style={{ backgroundColor: "var(--bg-light)", cursor: "not-allowed" }}
                  />
                </div>

                <div className="form-group user-form-full">
                  <label className="form-label">Địa chỉ</label>
                  <textarea
                    className="form-textarea"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Nhập địa chỉ"
                    rows={3}
                    disabled
                    style={{ backgroundColor: "var(--bg-light)", cursor: "not-allowed" }}
                  />
                  <p style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                    Địa chỉ được cập nhật khi đăng ký
                  </p>
                </div>
              </div>

              <div className="user-form-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    if (user) {
                      setFormData({
                        firstName: user.FName || "",
                        lastName: user.LName || "",
                        phone: user.Phone_Number || "",
                        address: formData.address,
                        email: user.Email || "",
                      });
                    }
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
