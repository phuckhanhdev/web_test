"use client";
import { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { uploadFiles } from "@/lib/upload";
import { getUserId } from "@/config/auth-client";
import { ClipLoader } from "react-spinners";
import Image from "next/image";
import "./setting.css";

const TABS = [
  { id: "profile", label: "Hồ sơ shop", icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
  { id: "vouchers", label: "Voucher", icon: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" },
  { id: "payment", label: "Thanh toán", icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" },
  { id: "shipping", label: "Vận chuyển", icon: "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" },
];

export default function SettingsPage() {
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  
  // Profile
  const [shop, setShop] = useState({ shopname: "", img: "", address: "" });
  const [editShop, setEditShop] = useState({ shopname: "", img: "", address: "" });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [saving, setSaving] = useState(false);
  
  // Vouchers
  const [vouchers, setVouchers] = useState([]);
  const [voucherModal, setVoucherModal] = useState(false);
  const [newVoucher, setNewVoucher] = useState({ name: "", type: "Discount", discount: "", start: "", end: "" });
  const [discount, setDiscount] = useState("");
  const [discountModal, setDiscountModal] = useState(false);
  const [firstTime, setFirstTime] = useState(false);
  
  // Payment Methods
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [allPaymentMethods, setAllPaymentMethods] = useState([]);
  const [paymentModal, setPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState("");
  
  // Shipping Methods
  const [shippingMethods, setShippingMethods] = useState([]);
  const [allShippingMethods, setAllShippingMethods] = useState([]);
  const [shippingModal, setShippingModal] = useState(false);
  const [selectedShipping, setSelectedShipping] = useState("");

  useEffect(() => {
    getUserId().then((id) => setUserId(id));
  }, []);

  useEffect(() => {
    if (!userId) return;
    
    const fetchAllData = async () => {
      try {
        // Fetch shop info
        const shopRes = await fetch(`/api/user/information?user_id=${userId}`);
        if (shopRes.ok) {
          const data = await shopRes.json();
          const shopData = {
            shopname: data.user?.Shop_name || "",
            img: data.user?.Shop_image || "",
            address: data.address?.[0]?.Address || "",
          };
          setShop(shopData);
          setEditShop(shopData);
        }
        
        // Fetch discount
        const discountRes = await fetch(`/api/seller/discount?seller_id=${userId}`);
        if (discountRes.ok) {
          const discountData = await discountRes.json();
          if (!discountData || discountData.length === 0 || !discountData[0]?.Shop_condition) {
            setDiscount(0);
            setFirstTime(true);
          } else {
            setDiscount(discountData[0].Shop_condition);
            setFirstTime(false);
          }
        }
        
        // Fetch vouchers
        const vouchersRes = await fetch(`/api/seller/vouchers?seller_id=${userId}`);
        if (vouchersRes.ok) {
          const vouchersData = await vouchersRes.json();
          setVouchers(vouchersData);
        }
        
        // Fetch payment methods
        const [paymentRes, allPaymentRes] = await Promise.all([
          fetch(`/api/user/payment_method_of_seller?seller_id=${userId}`),
          fetch(`/api/seller/payment_methods`),
        ]);
        if (paymentRes.ok) setPaymentMethods(await paymentRes.json());
        if (allPaymentRes.ok) setAllPaymentMethods(await allPaymentRes.json());
        
        // Fetch shipping methods
        const [shippingRes, allShippingRes] = await Promise.all([
          fetch(`/api/user/shipping_company_of_seller?seller_id=${userId}`),
          fetch(`/api/seller/shipping_companies`),
        ]);
        if (shippingRes.ok) setShippingMethods(await shippingRes.json());
        if (allShippingRes.ok) setAllShippingMethods(await allShippingRes.json());
        
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAllData();
  }, [userId]);

  // Refetch functions
  const refetchVouchers = async () => {
    const res = await fetch(`/api/seller/vouchers?seller_id=${userId}`);
    if (res.ok) setVouchers(await res.json());
  };
  
  const refetchPaymentMethods = async () => {
    const res = await fetch(`/api/user/payment_method_of_seller?seller_id=${userId}`);
    if (res.ok) setPaymentMethods(await res.json());
  };
  
  const refetchShippingMethods = async () => {
    const res = await fetch(`/api/user/shipping_company_of_seller?seller_id=${userId}`);
    if (res.ok) setShippingMethods(await res.json());
  };

  // Profile handlers
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFiles([file]);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      let imageUrl = shop.img;
      if (selectedFiles.length > 0) {
        const urls = await uploadFiles(selectedFiles);
        if (urls && urls.length > 0) imageUrl = urls[0];
      }
      
      const res = await fetch(`/api/seller/information`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName: editShop.shopname,
          User_ID: userId,
          shopImg: imageUrl,
        }),
      });
      
      if (res.ok) {
        toast.success("Đã cập nhật thông tin shop!");
        setShop({ ...editShop, img: imageUrl });
        setSelectedFiles([]);
        setPreviewImage(null);
      } else {
        toast.error("Không thể cập nhật thông tin");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Có lỗi xảy ra");
    } finally {
      setSaving(false);
    }
  };

  // Voucher handlers
  const handleAddVoucher = async () => {
    try {
      const res = await fetch(`/api/seller/vouchers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId: userId,
          name: newVoucher.name,
          type: newVoucher.type,
          discountValue: newVoucher.discount,
          start: newVoucher.start,
          end: newVoucher.end,
        }),
      });
      
      if (res.ok) {
        toast.success("Đã thêm voucher!");
        setVoucherModal(false);
        setNewVoucher({ name: "", type: "Discount", discount: "", start: "", end: "" });
        refetchVouchers();
      } else {
        toast.error("Không thể thêm voucher");
      }
    } catch (error) {
      console.error("Error adding voucher:", error);
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleDeleteVoucher = async (voucherId) => {
    if (!confirm("Bạn có chắc muốn xóa voucher này?")) return;
    
    try {
      const res = await fetch(`/api/seller/vouchers`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voucherId: [voucherId] }),
      });
      
      if (res.ok) {
        toast.success("Đã xóa voucher!");
        refetchVouchers();
      } else {
        toast.error("Không thể xóa voucher");
      }
    } catch (error) {
      console.error("Error deleting voucher:", error);
    }
  };

  const handleSaveDiscount = async () => {
    try {
      const method = firstTime ? "POST" : "PUT";
      const res = await fetch(`/api/seller/discount`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerID: userId, Shop_condition: discount }),
      });
      
      if (res.ok) {
        toast.success("Đã cập nhật điều kiện giảm giá!");
        setDiscountModal(false);
        if (firstTime) setFirstTime(false);
      } else {
        toast.error("Không thể cập nhật");
      }
    } catch (error) {
      console.error("Error saving discount:", error);
    }
  };

  // Payment handlers
  const handleAddPayment = async () => {
    if (!selectedPayment) {
      toast.error("Vui lòng chọn phương thức thanh toán");
      return;
    }
    
    try {
      const res = await fetch(`/api/seller/payment_methods`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seller_ID: userId,
          payment_method_ID_list: [parseInt(selectedPayment)],
        }),
      });
      
      if (res.ok) {
        toast.success("Đã thêm phương thức thanh toán!");
        setPaymentModal(false);
        setSelectedPayment("");
        refetchPaymentMethods();
      } else {
        toast.error("Không thể thêm phương thức");
      }
    } catch (error) {
      console.error("Error adding payment method:", error);
    }
  };

  const handleDeletePayment = async (methodId) => {
    try {
      const res = await fetch(`/api/seller/payment_methods`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seller_ID: userId, method_ID: [methodId] }),
      });
      
      if (res.ok) {
        toast.success("Đã xóa phương thức thanh toán!");
        refetchPaymentMethods();
      }
    } catch (error) {
      console.error("Error deleting payment method:", error);
    }
  };

  // Shipping handlers
  const handleAddShipping = async () => {
    if (!selectedShipping) {
      toast.error("Vui lòng chọn công ty vận chuyển");
      return;
    }
    
    try {
      const res = await fetch(`/api/seller/shipping_companies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seller_ID: userId,
          shipping_company_ID_list: [parseInt(selectedShipping)],
        }),
      });
      
      if (res.ok) {
        toast.success("Đã thêm công ty vận chuyển!");
        setShippingModal(false);
        setSelectedShipping("");
        refetchShippingMethods();
      } else {
        toast.error("Không thể thêm công ty");
      }
    } catch (error) {
      console.error("Error adding shipping method:", error);
    }
  };

  const handleDeleteShipping = async (companyId) => {
    try {
      const res = await fetch(`/api/seller/shipping_companies`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seller_ID: userId, company_ID: [companyId] }),
      });
      
      if (res.ok) {
        toast.success("Đã xóa công ty vận chuyển!");
        refetchShippingMethods();
      }
    } catch (error) {
      console.error("Error deleting shipping method:", error);
    }
  };

  if (loading) {
    return (
      <div className="seller-loading">
        <ClipLoader color="#F47521" size={40} />
        <p className="seller-loading-text">Đang tải cài đặt...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <ToastContainer position="bottom-right" autoClose={2000} />
      
      {/* Header */}
      <div className="seller-page-header">
        <h1 className="seller-page-title">Cài đặt</h1>
      </div>

      {/* Tabs */}
      <div className="settings-layout">
        <div className="settings-sidebar">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`settings-tab-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="settings-content">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="seller-card">
              <div className="seller-card-header">
                <h2 className="seller-card-title">Thông tin shop</h2>
              </div>
              
              <div className="settings-profile">
                <div className="settings-profile-image">
                  <div className="settings-avatar">
                    <Image
                      src={previewImage || shop.img || "/default-shop.png"}
                      alt="Shop"
                      fill
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <label className="settings-upload-btn">
                    <input type="file" accept="image/*" onChange={handleImageChange} hidden />
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                    </svg>
                    Đổi ảnh
                  </label>
                </div>
                
                <div className="settings-profile-form">
                  <div className="seller-form-group">
                    <label className="seller-form-label">Tên shop</label>
                    <input
                      type="text"
                      className="seller-form-input"
                      value={editShop.shopname}
                      onChange={(e) => setEditShop({ ...editShop, shopname: e.target.value })}
                    />
                  </div>
                  
                  <div className="seller-form-group">
                    <label className="seller-form-label">Địa chỉ</label>
                    <input
                      type="text"
                      className="seller-form-input"
                      value={editShop.address}
                      disabled
                      style={{ backgroundColor: "#f5f5f5" }}
                    />
                    <p style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                      Liên hệ admin để thay đổi địa chỉ
                    </p>
                  </div>
                  
                  <button
                    className="seller-btn seller-btn-primary"
                    onClick={handleSaveProfile}
                    disabled={saving}
                  >
                    {saving ? "Đang lưu..." : "Lưu thay đổi"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Vouchers Tab */}
          {activeTab === "vouchers" && (
            <>
              <div className="seller-card">
                <div className="seller-card-header">
                  <h2 className="seller-card-title">Điều kiện freeship</h2>
                  <button className="seller-btn seller-btn-secondary seller-btn-sm" onClick={() => setDiscountModal(true)}>
                    Chỉnh sửa
                  </button>
                </div>
                <p className="settings-discount-value">
                  Đơn hàng từ <strong>{Number(discount || 0).toLocaleString("vi-VN")}₫</strong> được miễn phí ship
                </p>
              </div>
              
              <div className="seller-card" style={{ marginTop: "20px" }}>
                <div className="seller-card-header">
                  <h2 className="seller-card-title">Danh sách voucher</h2>
                  <button className="seller-btn seller-btn-primary seller-btn-sm" onClick={() => setVoucherModal(true)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Thêm voucher
                  </button>
                </div>
                
                {vouchers.length > 0 ? (
                  <div className="seller-table-container">
                    <table className="seller-table">
                      <thead>
                        <tr>
                          <th>Mã voucher</th>
                          <th>Loại</th>
                          <th>Giảm giá</th>
                          <th>Bắt đầu</th>
                          <th>Kết thúc</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {vouchers.map((v) => (
                          <tr key={v.Voucher_ID}>
                            <td><strong>{v.Voucher_Name}</strong></td>
                            <td><span className="seller-badge seller-badge-processing">{v.Type}</span></td>
                            <td>{v.Discount_Value}%</td>
                            <td>{new Date(v.Start).toLocaleDateString("vi-VN")}</td>
                            <td>{new Date(v.End).toLocaleDateString("vi-VN")}</td>
                            <td>
                              <button
                                className="seller-btn seller-btn-ghost seller-btn-sm settings-delete-btn"
                                onClick={() => handleDeleteVoucher(v.Voucher_ID)}
                              >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="seller-empty">
                    <p className="seller-empty-text">Chưa có voucher nào</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Payment Tab */}
          {activeTab === "payment" && (
            <div className="seller-card">
              <div className="seller-card-header">
                <h2 className="seller-card-title">Phương thức thanh toán</h2>
                <button className="seller-btn seller-btn-primary seller-btn-sm" onClick={() => setPaymentModal(true)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Thêm phương thức
                </button>
              </div>
              
              {paymentMethods.length > 0 ? (
                <div className="settings-methods-list">
                  {paymentMethods.map((m) => (
                    <div key={m.Method_ID} className="settings-method-item">
                      <div className="settings-method-info">
                        <span className="settings-method-name">{m.Method_name}</span>
                        <span className="settings-method-note">{m.Note}</span>
                      </div>
                      <button
                        className="seller-btn seller-btn-ghost seller-btn-icon settings-delete-btn"
                        onClick={() => handleDeletePayment(m.Method_ID)}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="seller-empty">
                  <p className="seller-empty-text">Chưa có phương thức thanh toán nào</p>
                </div>
              )}
            </div>
          )}

          {/* Shipping Tab */}
          {activeTab === "shipping" && (
            <div className="seller-card">
              <div className="seller-card-header">
                <h2 className="seller-card-title">Công ty vận chuyển</h2>
                <button className="seller-btn seller-btn-primary seller-btn-sm" onClick={() => setShippingModal(true)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Thêm công ty
                </button>
              </div>
              
              {shippingMethods.length > 0 ? (
                <div className="settings-methods-list">
                  {shippingMethods.map((m) => (
                    <div key={m.Company_ID} className="settings-method-item">
                      <div className="settings-method-info">
                        <span className="settings-method-name">{m.Company_name}</span>
                        <span className="settings-method-note">{m.Price?.toLocaleString("vi-VN")}₫ - {m.Note}</span>
                      </div>
                      <button
                        className="seller-btn seller-btn-ghost seller-btn-icon settings-delete-btn"
                        onClick={() => handleDeleteShipping(m.Company_ID)}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="seller-empty">
                  <p className="seller-empty-text">Chưa có công ty vận chuyển nào</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      
      {/* Voucher Modal */}
      {voucherModal && (
        <div className="seller-modal-overlay" onClick={() => setVoucherModal(false)}>
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <h3 className="seller-modal-title">Thêm voucher mới</h3>
              <button className="seller-modal-close" onClick={() => setVoucherModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="seller-modal-body">
              <div className="seller-form-group">
                <label className="seller-form-label">Tên voucher</label>
                <input
                  type="text"
                  className="seller-form-input"
                  value={newVoucher.name}
                  onChange={(e) => setNewVoucher({ ...newVoucher, name: e.target.value })}
                />
              </div>
              <div className="seller-form-row">
                <div className="seller-form-group">
                  <label className="seller-form-label">Loại</label>
                  <select
                    className="seller-form-select"
                    value={newVoucher.type}
                    onChange={(e) => setNewVoucher({ ...newVoucher, type: e.target.value })}
                  >
                    <option value="Discount">Giảm giá</option>
                    <option value="Freeship">Freeship</option>
                    <option value="Ship">Giảm phí ship</option>
                  </select>
                </div>
                <div className="seller-form-group">
                  <label className="seller-form-label">Giảm giá (%)</label>
                  <input
                    type="number"
                    className="seller-form-input"
                    value={newVoucher.discount}
                    onChange={(e) => setNewVoucher({ ...newVoucher, discount: e.target.value })}
                  />
                </div>
              </div>
              <div className="seller-form-row">
                <div className="seller-form-group">
                  <label className="seller-form-label">Ngày bắt đầu</label>
                  <input
                    type="date"
                    className="seller-form-input"
                    value={newVoucher.start}
                    onChange={(e) => setNewVoucher({ ...newVoucher, start: e.target.value })}
                  />
                </div>
                <div className="seller-form-group">
                  <label className="seller-form-label">Ngày kết thúc</label>
                  <input
                    type="date"
                    className="seller-form-input"
                    value={newVoucher.end}
                    onChange={(e) => setNewVoucher({ ...newVoucher, end: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="seller-modal-footer">
              <button className="seller-btn seller-btn-secondary" onClick={() => setVoucherModal(false)}>Hủy</button>
              <button className="seller-btn seller-btn-primary" onClick={handleAddVoucher}>Thêm voucher</button>
            </div>
          </div>
        </div>
      )}

      {/* Discount Modal */}
      {discountModal && (
        <div className="seller-modal-overlay" onClick={() => setDiscountModal(false)}>
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <h3 className="seller-modal-title">Điều kiện freeship</h3>
              <button className="seller-modal-close" onClick={() => setDiscountModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="seller-modal-body">
              <div className="seller-form-group">
                <label className="seller-form-label">Đơn hàng tối thiểu (VND)</label>
                <input
                  type="number"
                  className="seller-form-input"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </div>
            </div>
            <div className="seller-modal-footer">
              <button className="seller-btn seller-btn-secondary" onClick={() => setDiscountModal(false)}>Hủy</button>
              <button className="seller-btn seller-btn-primary" onClick={handleSaveDiscount}>Lưu</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {paymentModal && (
        <div className="seller-modal-overlay" onClick={() => setPaymentModal(false)}>
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <h3 className="seller-modal-title">Thêm phương thức thanh toán</h3>
              <button className="seller-modal-close" onClick={() => setPaymentModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="seller-modal-body">
              <div className="seller-form-group">
                <label className="seller-form-label">Phương thức thanh toán</label>
                <select
                  className="seller-form-select"
                  value={selectedPayment}
                  onChange={(e) => setSelectedPayment(e.target.value)}
                >
                  <option value="">-- Chọn phương thức --</option>
                  {allPaymentMethods.map((m) => (
                    <option key={m.Method_ID} value={m.Method_ID}>{m.Method_name}</option>
                  ))}
                </select>
              </div>
              {selectedPayment && (
                <p style={{ fontSize: "14px", color: "#666", marginTop: "-10px" }}>
                  {allPaymentMethods.find((m) => m.Method_ID === parseInt(selectedPayment))?.Note}
                </p>
              )}
            </div>
            <div className="seller-modal-footer">
              <button className="seller-btn seller-btn-secondary" onClick={() => setPaymentModal(false)}>Hủy</button>
              <button className="seller-btn seller-btn-primary" onClick={handleAddPayment}>Thêm</button>
            </div>
          </div>
        </div>
      )}

      {/* Shipping Modal */}
      {shippingModal && (
        <div className="seller-modal-overlay" onClick={() => setShippingModal(false)}>
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <h3 className="seller-modal-title">Thêm công ty vận chuyển</h3>
              <button className="seller-modal-close" onClick={() => setShippingModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="seller-modal-body">
              <div className="seller-form-group">
                <label className="seller-form-label">Công ty vận chuyển</label>
                <select
                  className="seller-form-select"
                  value={selectedShipping}
                  onChange={(e) => setSelectedShipping(e.target.value)}
                >
                  <option value="">-- Chọn công ty --</option>
                  {allShippingMethods.map((m) => (
                    <option key={m.Company_ID} value={m.Company_ID}>{m.Company_name}</option>
                  ))}
                </select>
              </div>
              {selectedShipping && (() => {
                const company = allShippingMethods.find((m) => m.Company_ID === parseInt(selectedShipping));
                return company && (
                  <div style={{ fontSize: "14px", color: "#666", marginTop: "-10px" }}>
                    <p><strong>Giá:</strong> {company.Price?.toLocaleString("vi-VN")}₫</p>
                    <p>{company.Note}</p>
                  </div>
                );
              })()}
            </div>
            <div className="seller-modal-footer">
              <button className="seller-btn seller-btn-secondary" onClick={() => setShippingModal(false)}>Hủy</button>
              <button className="seller-btn seller-btn-primary" onClick={handleAddShipping}>Thêm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
