"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getUserId } from "@/config/auth-client";
import "./checkout.css";

const FALLBACK_IMAGE = "/product_1.webp";

export default function CheckoutPage() {
  const router = useRouter();
  const [userID, setUserID] = useState("guest");
  const [user, setUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [address, setAddress] = useState({
    name: "",
    phone: "",
    address: "",
    note: "",
  });
  // Voucher state: { [sellerId]: { vouchers: [], selected: null, shopName: "" } }
  const [sellerData, setSellerData] = useState({});
  const [voucherInputs, setVoucherInputs] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await getUserId();
        setUserID(id);

        if (!id || id === "guest") {
          router.push("/sign_in");
          return;
        }

        // Fetch user info
        const userRes = await fetch(`/api/user/information?user_id=${encodeURIComponent(id)}`);
        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData.user);
          if (userData.user) {
            const fullName = `${userData.user.FName || ""} ${userData.user.LName || ""}`.trim();
            setAddress({
              name: fullName || userData.user.Full_Name || "",
              phone: userData.user.Phone_Number || userData.user.Phone || "",
              address: Array.isArray(userData.address) && userData.address[0] 
                ? userData.address[0].Address 
                : (userData.user.Address || ""),
              note: "",
            });
          }
        }

        // Fetch cart - grouped by seller
        const cartRes = await fetch(`/api/user/cart?user_id=${encodeURIComponent(id)}`);
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          if (!cartData.cart || cartData.cart.length === 0) {
            router.push("/homepage/cart");
            return;
          }
          setCartItems(cartData.cart);

          // Get unique seller IDs and fetch vouchers + seller info
          const uniqueSellerIds = [...new Set(
            cartData.cart.flatMap(group => group?.map(item => item.Seller_ID) || [])
          )].filter(Boolean);

          const sellerInfo = {};
          
          await Promise.all(uniqueSellerIds.map(async (sellerId) => {
            // Fetch seller info for shop name
            let shopName = `Shop ${sellerId.substring(0, 8)}...`;
            try {
              const sellerRes = await fetch(`/api/seller/information?seller_id=${encodeURIComponent(sellerId)}`);
              if (sellerRes.ok) {
                const info = await sellerRes.json();
                const seller = Array.isArray(info) ? info[0] : info;
                shopName = seller?.Shop_name || 
                  `${seller?.FName || ""} ${seller?.LName || ""}`.trim() || 
                  shopName;
              }
            } catch (err) {
              console.error("Error fetching seller:", err);
            }

            // Fetch vouchers
            let vouchers = [];
            try {
              const voucherRes = await fetch(`/api/seller/vouchers?seller_id=${encodeURIComponent(sellerId)}`);
              if (voucherRes.ok) {
                const vData = await voucherRes.json();
                vouchers = Array.isArray(vData) ? vData : [];
              }
            } catch (err) {
              console.error("Error fetching vouchers:", err);
            }

            sellerInfo[sellerId] = { shopName, vouchers, selected: null };
          }));

          setSellerData(sellerInfo);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const formatPrice = (price) => {
    const numPrice = Number(price);
    if (numPrice && !isNaN(numPrice) && numPrice > 0) {
      return `${Math.floor(numPrice).toLocaleString("vi-VN")}₫`;
    }
    return "0₫";
  };

  // Get item price from API response - use Option_price (from Get_Cart)
  const getItemPrice = (item) => {
    return item.Option_price || item.Option_Price || item.First_Option_Price || 0;
  };

  // Select voucher for a seller
  const handleSelectVoucher = (sellerId, voucher) => {
    setSellerData(prev => ({
      ...prev,
      [sellerId]: { ...prev[sellerId], selected: voucher }
    }));
  };

  // Clear voucher
  const handleClearVoucher = (sellerId) => {
    setSellerData(prev => ({
      ...prev,
      [sellerId]: { ...prev[sellerId], selected: null }
    }));
    setVoucherInputs(prev => ({ ...prev, [sellerId]: "" }));
  };

  // Apply voucher code
  const handleApplyVoucherCode = (sellerId) => {
    const code = voucherInputs[sellerId]?.trim();
    if (!code) return;
    
    const data = sellerData[sellerId];
    if (!data) return;
    
    const voucher = data.vouchers.find(
      v => v.Voucher_Name?.toLowerCase() === code.toLowerCase()
    );
    
    if (voucher) {
      handleSelectVoucher(sellerId, voucher);
      toast.success("Áp dụng voucher thành công!");
    } else {
      toast.error("Mã voucher không hợp lệ");
    }
  };

  // Calculate discount for a seller
  const calculateSellerDiscount = (sellerId, subtotal) => {
    const selected = sellerData[sellerId]?.selected;
    if (!selected) return 0;
    
    if (selected.Type === 'Percentage') {
      return Math.floor(subtotal * (selected.Discount_Value / 100));
    }
    return Math.min(selected.Discount_Value, subtotal);
  };

  // Calculate totals per seller
  const sellerTotals = cartItems.map(sellerGroup => {
    if (!sellerGroup || sellerGroup.length === 0) return null;
    const sellerId = sellerGroup[0].Seller_ID;
    const shopName = sellerData[sellerId]?.shopName || `Shop ${sellerId?.substring(0, 8) || ""}...`;
    const subtotal = sellerGroup.reduce((sum, item) => {
      return sum + (Number(getItemPrice(item)) || 0) * (item.Quantity || 1);
    }, 0);
    const discount = calculateSellerDiscount(sellerId, subtotal);
    return { sellerId, shopName, subtotal, discount, items: sellerGroup };
  }).filter(Boolean);

  // Flatten for display
  const flatCartItems = cartItems.flat();

  const subtotal = flatCartItems.reduce((sum, item) => {
    return sum + (Number(getItemPrice(item)) || 0) * (item.Quantity || 1);
  }, 0);

  const totalDiscount = sellerTotals.reduce((sum, s) => sum + s.discount, 0);
  const shipping = (subtotal - totalDiscount) >= 500000 ? 0 : 30000;
  const total = subtotal - totalDiscount + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!address.name || !address.phone || !address.address) {
      toast.error("Vui lòng điền đầy đủ thông tin giao hàng");
      return;
    }

    setSubmitting(true);

    try {
      // Create order for each seller group
      const orderPromises = cartItems.map(async (sellerItems) => {
        if (!sellerItems || sellerItems.length === 0) return null;

        const sellerId = sellerItems[0].Seller_ID;
        const sellerSubtotal = sellerItems.reduce((sum, item) => {
          return sum + (Number(getItemPrice(item)) || 0) * (item.Quantity || 1);
        }, 0);
        const sellerQuantity = sellerItems.reduce((sum, item) => sum + (item.Quantity || 1), 0);
        const selectedVoucher = sellerData[sellerId]?.selected;
        const discount = calculateSellerDiscount(sellerId, sellerSubtotal);
        const sellerTotal = sellerSubtotal - discount;

        const productList = sellerItems.map((item) => ({
          Product_ID: item.Product_ID,
          Option_number: item.Option_number || 0,
          Quantity: item.Quantity || 1,
          Original_price: getItemPrice(item),
        }));

        const response = await fetch("/api/user/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            Seller_ID: sellerId,
            Customer_ID: userID,
            Address: `${address.name} - ${address.phone} - ${address.address}`,
            Total_quantity: sellerQuantity,
            Total_price: sellerTotal,
            Product_list: productList,
            Customer_name: address.name,
            Customer_phone_number: address.phone,
            Note: address.note,
            Shipping_company_ID: null,
            Payment_method_id: paymentMethod === "cod" ? 1 : 2,
            Voucher_ID: selectedVoucher?.Voucher_ID || null,
            DiscountType: selectedVoucher?.Type || null,
            Discount_percentage: selectedVoucher?.Type === 'Percentage' ? selectedVoucher.Discount_Value : 0,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to create order");
        }
        return response.json();
      });

      const results = await Promise.all(orderPromises);
      const successfulOrders = results.filter(r => r !== null);

      if (successfulOrders.length > 0) {
        // Clear cart
        for (const item of flatCartItems) {
          try {
            await fetch("/api/user/cart", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                product_id: item.Product_ID,
                user_id: userID,
                option_number: item.Option_number || 0,
              }),
            });
          } catch (err) {
            console.error("Error removing cart item:", err);
          }
        }

        toast.success("Đặt hàng thành công!");
        const firstOrder = successfulOrders[0];
        router.push(firstOrder?.Order_ID 
          ? `/homepage/order_managment/${firstOrder.Order_ID}` 
          : "/homepage/order_managment"
        );
      } else {
        toast.error("Không thể đặt hàng. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Có lỗi xảy ra khi đặt hàng");
    } finally {
      setSubmitting(false);
    }
  };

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
      <div className="checkout-page">
        <div className="checkout-header">
          <h1 className="checkout-title">Thanh toán</h1>
        </div>

        <form className="checkout-grid" onSubmit={handleSubmit}>
          {/* Checkout Form */}
          <div className="checkout-form">
            {/* Shipping Address */}
            <section className="checkout-section">
              <h2 className="checkout-section-title">Địa chỉ giao hàng</h2>
              
              <div className="checkout-form-grid">
                <div className="checkout-form-group">
                  <label className="form-label">Họ tên người nhận *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={address.name}
                    onChange={(e) => setAddress({ ...address, name: e.target.value })}
                    placeholder="Nhập họ tên"
                    required
                  />
                </div>
                
                <div className="checkout-form-group">
                  <label className="form-label">Số điện thoại *</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    placeholder="Nhập số điện thoại"
                    required
                  />
                </div>
                
                <div className="checkout-form-group checkout-form-full">
                  <label className="form-label">Địa chỉ *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={address.address}
                    onChange={(e) => setAddress({ ...address, address: e.target.value })}
                    placeholder="Nhập địa chỉ giao hàng"
                    required
                  />
                </div>
                
                <div className="checkout-form-group checkout-form-full">
                  <label className="form-label">Ghi chú</label>
                  <textarea
                    className="form-textarea"
                    value={address.note}
                    onChange={(e) => setAddress({ ...address, note: e.target.value })}
                    placeholder="Ghi chú cho đơn hàng (không bắt buộc)"
                    rows={3}
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="checkout-section">
              <h2 className="checkout-section-title">Phương thức thanh toán</h2>
              
              <div className="checkout-payment-methods">
                <div
                  className={`checkout-payment-option ${paymentMethod === "cod" ? "active" : ""}`}
                  onClick={() => setPaymentMethod("cod")}
                >
                  <div className="checkout-payment-radio" />
                  <div className="checkout-payment-info">
                    <h4>Thanh toán khi nhận hàng (COD)</h4>
                    <p>Thanh toán bằng tiền mặt khi nhận hàng</p>
                  </div>
                </div>
                
                <div
                  className={`checkout-payment-option ${paymentMethod === "bank" ? "active" : ""}`}
                  onClick={() => setPaymentMethod("bank")}
                >
                  <div className="checkout-payment-radio" />
                  <div className="checkout-payment-info">
                    <h4>Chuyển khoản ngân hàng</h4>
                    <p>Chuyển khoản qua tài khoản ngân hàng</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Voucher Section */}
            <section className="checkout-section">
              <h2 className="checkout-section-title">Mã giảm giá</h2>
              
              {sellerTotals.map(({ sellerId, shopName, subtotal: sellerSubtotal }) => {
                const data = sellerData[sellerId] || { vouchers: [], selected: null };
                const hasVouchers = data.vouchers.length > 0;
                
                return (
                  <div key={sellerId} className="checkout-voucher-seller">
                    <div className="checkout-voucher-seller-header">
                      <span className="checkout-voucher-seller-name">{shopName}</span>
                      <span className="checkout-voucher-seller-subtotal">{formatPrice(sellerSubtotal)}</span>
                    </div>
                    
                    <div className="checkout-voucher-input-group">
                      <input
                        type="text"
                        className="checkout-voucher-input"
                        placeholder="Nhập mã voucher"
                        value={voucherInputs[sellerId] || ""}
                        onChange={(e) => setVoucherInputs(prev => ({ ...prev, [sellerId]: e.target.value }))}
                        disabled={!!data.selected}
                      />
                      {data.selected ? (
                        <button type="button" className="checkout-voucher-btn remove" onClick={() => handleClearVoucher(sellerId)}>
                          Hủy
                        </button>
                      ) : (
                        <button type="button" className="checkout-voucher-btn apply" onClick={() => handleApplyVoucherCode(sellerId)}>
                          Áp dụng
                        </button>
                      )}
                    </div>

                    {data.selected && (
                      <div className="checkout-voucher-selected">
                        <span className="checkout-voucher-selected-name">{data.selected.Voucher_Name}</span>
                        <span className="checkout-voucher-selected-value">
                          -{data.selected.Type === 'Percentage' 
                            ? `${data.selected.Discount_Value}%` 
                            : formatPrice(data.selected.Discount_Value)}
                        </span>
                      </div>
                    )}

                    {hasVouchers && !data.selected && (
                      <div className="checkout-voucher-list">
                        <span className="checkout-voucher-list-title">Voucher khả dụng:</span>
                        {data.vouchers.map(voucher => (
                          <div
                            key={voucher.Voucher_ID}
                            className="checkout-voucher-option"
                            onClick={() => handleSelectVoucher(sellerId, voucher)}
                          >
                            <span className="checkout-voucher-option-name">{voucher.Voucher_Name}</span>
                            <span className="checkout-voucher-option-desc">
                              Giảm {voucher.Type === 'Percentage' 
                                ? `${voucher.Discount_Value}%` 
                                : formatPrice(voucher.Discount_Value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {!hasVouchers && !data.selected && (
                      <p className="checkout-voucher-empty">Không có voucher từ shop này</p>
                    )}
                  </div>
                );
              })}
            </section>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary">
            <h2 className="checkout-summary-title">Đơn hàng của bạn</h2>
            
            <div className="checkout-items">
              {flatCartItems.map((item, idx) => (
                <div key={`${item.Product_ID}-${item.Option_number}-${idx}`} className="checkout-item">
                  <div className="checkout-item-image">
                    <Image
                      src={item.Image_url || item.First_Image || FALLBACK_IMAGE}
                      alt={item.Product_title || "Sản phẩm"}
                      width={60}
                      height={60}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className="checkout-item-info">
                    <p className="checkout-item-title">{item.Product_title}</p>
                    {item.Option_name && (
                      <p className="checkout-item-option">{item.Option_name}</p>
                    )}
                    <p className="checkout-item-price">{formatPrice(getItemPrice(item))}</p>
                  </div>
                  <span className="checkout-item-qty">x{item.Quantity || 1}</span>
                </div>
              ))}
            </div>

            <div className="checkout-summary-row">
              <span className="checkout-summary-label">Tạm tính</span>
              <span className="checkout-summary-value">{formatPrice(subtotal)}</span>
            </div>
            
            {totalDiscount > 0 && (
              <div className="checkout-summary-row checkout-summary-discount">
                <span className="checkout-summary-label">Giảm giá voucher</span>
                <span className="checkout-summary-value discount">-{formatPrice(totalDiscount)}</span>
              </div>
            )}
            
            <div className="checkout-summary-row">
              <span className="checkout-summary-label">Phí vận chuyển</span>
              <span className="checkout-summary-value">
                {shipping === 0 ? "Miễn phí" : formatPrice(shipping)}
              </span>
            </div>
            
            <div className="checkout-summary-total">
              <span className="checkout-summary-label">Tổng cộng</span>
              <span className="checkout-summary-value">{formatPrice(total)}</span>
            </div>

            <button
              type="submit"
              className="checkout-submit-btn"
              disabled={submitting || flatCartItems.length === 0}
            >
              {submitting ? "Đang xử lý..." : "Đặt hàng"}
            </button>

            <p className="checkout-terms">
              Bằng việc đặt hàng, bạn đồng ý với{" "}
              <a href="/term">Điều khoản sử dụng</a> của chúng tôi
            </p>
          </div>
        </form>
      </div>
    </>
  );
}
