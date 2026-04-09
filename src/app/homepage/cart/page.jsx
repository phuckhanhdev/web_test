"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getUserId } from "@/config/auth-client";
import "./cart.css";

const FALLBACK_IMAGE = "/product_1.webp";

export default function CartPage() {
  const router = useRouter();
  const [userID, setUserID] = useState("guest");
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const id = await getUserId();
        setUserID(id || "guest");

        if (!id || id === "guest") {
          router.push("/sign_in");
          return;
        }

        const response = await fetch(`/api/user/cart?user_id=${encodeURIComponent(id)}`);
        if (response.ok) {
          const data = await response.json();
          // API returns { cart: groupedCart, checkout: [] }
          // cart is array of arrays (grouped by seller), flatten it
          const grouped = data.cart || [];
          const flatItems = grouped.flat();
          setCartItems(flatItems);
        }
      } catch (error) {
        console.error("Error fetching cart:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [router]);

  const updateQuantity = async (item, delta) => {
    const newQty = (item.Cart_Quantity || item.Quantity || 1) + delta;
    if (newQty < 1) return;

    try {
      const response = await fetch("/api/user/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation: "updateQuantity",
          product_id: item.Product_ID,
          user_id: userID,
          option_number: item.Option_Number || item.Product_Option_Number || 0,
          quantity: newQty,
        }),
      });

      if (response.ok) {
        setCartItems((prev) =>
          prev.map((i) =>
            i.Product_ID === item.Product_ID &&
            (i.Option_Number || i.Product_Option_Number) === (item.Option_Number || item.Product_Option_Number)
              ? { ...i, Cart_Quantity: newQty, Quantity: newQty }
              : i
          )
        );
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Không thể cập nhật số lượng");
    }
  };

  const removeItem = async (item) => {
    try {
      const response = await fetch("/api/user/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: item.Product_ID,
          user_id: userID,
          option_number: item.Option_Number || item.Product_Option_Number || 0,
        }),
      });

      if (response.ok) {
        setCartItems((prev) =>
          prev.filter(
            (i) =>
              !(
                i.Product_ID === item.Product_ID &&
                (i.Option_Number || i.Product_Option_Number) === (item.Option_Number || item.Product_Option_Number)
              )
          )
        );
        toast.success("Đã xóa sản phẩm khỏi giỏ hàng");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Không thể xóa sản phẩm");
    }
  };

  const formatPrice = (price) => {
    const numPrice = Number(price);
    if (numPrice && !isNaN(numPrice) && numPrice > 0) {
      return `${Math.floor(numPrice).toLocaleString("vi-VN")}₫`;
    }
    return "Liên hệ";
  };

  const getItemQuantity = (item) => item.Cart_Quantity || item.Quantity || 1;
  // Get_Cart returns Option_price field (from stored procedure)
  const getItemPrice = (item) => {
    return item.Option_price || item.Option_Price || item.Product_Price || item.Price || item.First_Option_Price || 0;
  };

  const subtotal = cartItems.reduce((sum, item) => {
    return sum + (Number(getItemPrice(item)) || 0) * getItemQuantity(item);
  }, 0);

  const shipping = subtotal >= 500000 ? 0 : 30000;
  const total = subtotal + shipping;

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
      <div className="cart-page">
        <div className="cart-header">
          <h1 className="cart-title">
            Giỏ hàng <span className="cart-count">({cartItems.length} sản phẩm)</span>
          </h1>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <h3>Giỏ hàng trống</h3>
            <p>Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm</p>
            <Link href="/homepage" className="btn btn-primary">
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="cart-grid">
            {/* Cart Items */}
            <div className="cart-items">
              {cartItems.map((item, index) => (
                <div key={`${item.Product_ID}-${item.Option_Number || item.Product_Option_Number || 0}-${index}`} className="cart-item">
                  <div
                    className="cart-item-image"
                    onClick={() => router.push(`/homepage/${item.Product_ID}`)}
                  >
                    <Image
                      src={item.Image_url || item.First_Image || FALLBACK_IMAGE}
                      alt={item.Product_title || "Sản phẩm"}
                      width={120}
                      height={120}
                      style={{ objectFit: "cover" }}
                    />
                  </div>

                  <div className="cart-item-info">
                    <h3
                      className="cart-item-title"
                      onClick={() => router.push(`/homepage/${item.Product_ID}`)}
                    >
                      {item.Product_title}
                    </h3>
                    {(item.Product_Option_Name || item.Option_Name) && (
                      <p className="cart-item-option">
                        Phân loại: {item.Product_Option_Name || item.Option_Name}
                      </p>
                    )}
                    <p className="cart-item-price">{formatPrice(getItemPrice(item))}</p>
                  </div>

                  <div className="cart-item-actions">
                    <button
                      className="cart-item-delete"
                      onClick={() => removeItem(item)}
                      title="Xóa sản phẩm"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>

                    <div className="cart-item-quantity">
                      <button
                        className="cart-item-quantity-btn"
                        onClick={() => updateQuantity(item, -1)}
                        disabled={getItemQuantity(item) <= 1}
                      >
                        −
                      </button>
                      <input
                        type="text"
                        className="cart-item-quantity-value"
                        value={getItemQuantity(item)}
                        readOnly
                      />
                      <button
                        className="cart-item-quantity-btn"
                        onClick={() => updateQuantity(item, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="cart-summary">
              <h2 className="cart-summary-title">Tóm tắt đơn hàng</h2>
              
              <div className="cart-summary-row">
                <span className="cart-summary-label">Tạm tính</span>
                <span className="cart-summary-value">{formatPrice(subtotal)}</span>
              </div>
              
              <div className="cart-summary-row">
                <span className="cart-summary-label">Phí vận chuyển</span>
                <span className="cart-summary-value">
                  {shipping === 0 ? "Miễn phí" : formatPrice(shipping)}
                </span>
              </div>

              {subtotal < 500000 && (
                <p className="cart-summary-note">
                  Mua thêm {formatPrice(500000 - subtotal)} để được miễn phí vận chuyển
                </p>
              )}
              
              <div className="cart-summary-total">
                <span className="cart-summary-label">Tổng cộng</span>
                <span className="cart-summary-value">{formatPrice(total)}</span>
              </div>

              <button
                className="cart-checkout-btn"
                onClick={() => router.push("/homepage/checkout")}
              >
                Tiến hành thanh toán
              </button>

              <button
                className="cart-continue-btn"
                onClick={() => router.push("/homepage")}
              >
                Tiếp tục mua sắm
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
