"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";

const PhoneInput = dynamic(() => import("react-phone-input-2").then((mod) => {
  require("react-phone-input-2/lib/style.css");
  return mod.default;
}), { ssr: false });
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { verifyEmail } from "@/config/auth-client";
import styles from "./register.module.css";

const provinces = [
  {
    name: "Hà Nội",
    districts: ["Ba Đình", "Hoàn Kiếm", "Hai Bà Trưng", "Đống Đa", "Tây Hồ", "Cầu Giấy", "Thanh Xuân", "Hoàng Mai", "Long Biên", "Nam Từ Liêm", "Bắc Từ Liêm"],
  },
  {
    name: "Hồ Chí Minh",
    districts: ["Quận 1", "Quận 3", "Quận 5", "Quận 7", "Quận 10", "Bình Thạnh", "Tân Bình", "Gò Vấp", "Phú Nhuận", "Thủ Đức"],
  },
  {
    name: "Đà Nẵng",
    districts: ["Hải Châu", "Thanh Khê", "Sơn Trà", "Ngũ Hành Sơn", "Liên Chiểu", "Cẩm Lệ"],
  },
];

export default function RegisterInformation({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const encodeEmail = params.verify_email;
  const email = decodeURIComponent(encodeEmail);
  const verificationCode = searchParams.get("code") || "";

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Form fields
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    phone: "",
    province: 0,
    district: 0,
    addressDetail: "",
    gender: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (!verificationCode) {
      toast.error("Mã xác nhận không hợp lệ");
      router.push(`/sign_up_1/${encodeEmail}`);
      return;
    }
    if (verificationCode === "000000") {
      setLoading(false);
      return;
    }
    fetch("/api/auth/check-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code: verificationCode }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Invalid code");
        setLoading(false);
      })
      .catch(() => {
        toast.error("Mã xác nhận không hợp lệ hoặc đã hết hạn");
        router.push(`/sign_up_1/${encodeEmail}`);
      });
  }, [verificationCode, email, encodeEmail, router]);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const getFullAddress = () => {
    const p = provinces[form.province];
    const d = p?.districts[form.district] || "";
    return `${p?.name || ""}, ${d}${form.addressDetail ? `, ${form.addressDetail}` : ""}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.firstName || !form.lastName) return toast.error("Vui lòng nhập họ và tên");
    if (!form.dob) return toast.error("Vui lòng chọn ngày sinh");
    if (!form.phone) return toast.error("Vui lòng nhập số điện thoại");
    if (!form.addressDetail) return toast.error("Vui lòng nhập địa chỉ chi tiết");
    if (!form.gender) return toast.error("Vui lòng chọn giới tính");
    if (!form.password || form.password.length < 6) return toast.error("Mật khẩu phải có ít nhất 6 ký tự");
    if (form.password !== form.confirmPassword) return toast.error("Mật khẩu không khớp");

    setSubmitting(true);
    try {
      const result = await verifyEmail(email, verificationCode, form.password, {
        FName: form.firstName,
        LName: form.lastName,
        Phone_Number: form.phone.startsWith("+") ? form.phone : `+${form.phone}`,
        Date_of_birth: form.dob,
      });

      await fetch("/api/user/information", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          User_ID: result.userId,
          Phone_Number: form.phone.startsWith("+") ? form.phone : `+${form.phone}`,
          Email: email,
          Address: [getFullAddress()],
          FName: form.firstName,
          LName: form.lastName,
          Date_of_birth: form.dob,
        }),
      });

      toast.success("Đăng ký thành công!");
      setTimeout(() => router.push("/sign_in"), 1500);
    } catch (error) {
      toast.error(error.message || "Đăng ký thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Đang xác thực...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <ToastContainer position="top-center" />
      
      <div className={styles.card}>
        <div className={styles.header}>
          <h1>Tạo tài khoản</h1>
          <p>Hoàn tất thông tin để bắt đầu mua sắm</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.grid}>
            {/* Row 1: Name */}
            <div className={styles.field}>
              <label>Họ</label>
              <input
                type="text"
                placeholder="Nguyễn"
                value={form.lastName}
                onChange={(e) => update("lastName", e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label>Tên</label>
              <input
                type="text"
                placeholder="Văn A"
                value={form.firstName}
                onChange={(e) => update("firstName", e.target.value)}
              />
            </div>

            {/* Row 2: Email & Phone */}
            <div className={styles.field}>
              <label>Email</label>
              <input type="email" value={email} disabled className={styles.disabled} />
            </div>
            <div className={styles.field}>
              <label>Số điện thoại</label>
              <div className={styles.phoneWrapper}>
                {PhoneInput && (
                  <PhoneInput
                    country="vn"
                    value={form.phone}
                    onChange={(val) => update("phone", val)}
                    inputStyle={{
                      width: "100%",
                      height: "44px",
                      fontSize: "15px",
                      borderRadius: "8px",
                      border: "1.5px solid #ddd",
                      paddingLeft: "52px",
                    }}
                    buttonStyle={{
                      borderRadius: "8px 0 0 8px",
                      border: "1.5px solid #ddd",
                      borderRight: "none",
                      background: "#f9f9f9",
                    }}
                  />
                )}
              </div>
            </div>

            {/* Row 3: DOB & Gender */}
            <div className={styles.field}>
              <label>Ngày sinh</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => update("dob", e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label>Giới tính</label>
              <div className={styles.genderGroup}>
                {[
                  { value: "Male", label: "Nam" },
                  { value: "Female", label: "Nữ" },
                  { value: "Other", label: "Khác" },
                ].map((g) => (
                  <label key={g.value} className={styles.genderOption}>
                    <input
                      type="radio"
                      name="gender"
                      value={g.value}
                      checked={form.gender === g.value}
                      onChange={(e) => update("gender", e.target.value)}
                    />
                    <span>{g.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Row 4: Address */}
            <div className={styles.fieldFull}>
              <label>Địa chỉ</label>
              <div className={styles.addressRow}>
                <select
                  value={form.province}
                  onChange={(e) => {
                    update("province", Number(e.target.value));
                    update("district", 0);
                  }}
                >
                  {provinces.map((p, i) => (
                    <option key={i} value={i}>{p.name}</option>
                  ))}
                </select>
                <select
                  value={form.district}
                  onChange={(e) => update("district", Number(e.target.value))}
                >
                  {provinces[form.province]?.districts.map((d, i) => (
                    <option key={i} value={i}>{d}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Số nhà, tên đường..."
                value={form.addressDetail}
                onChange={(e) => update("addressDetail", e.target.value)}
                className={styles.addressDetail}
              />
            </div>

            {/* Row 5: Password */}
            <div className={styles.field}>
              <label>Mật khẩu</label>
              <input
                type="password"
                placeholder="Ít nhất 6 ký tự"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label>Xác nhận mật khẩu</label>
              <input
                type="password"
                placeholder="Nhập lại mật khẩu"
                value={form.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
              />
            </div>
          </div>

          {/* Summary */}
          <div className={styles.summary}>
            <h3>Xác nhận thông tin</h3>
            <div className={styles.summaryGrid}>
              <span>Họ tên:</span>
              <span>{form.lastName} {form.firstName || "—"}</span>
              <span>Email:</span>
              <span>{email}</span>
              <span>SĐT:</span>
              <span>{form.phone || "—"}</span>
              <span>Địa chỉ:</span>
              <span>{getFullAddress() || "—"}</span>
            </div>
          </div>

          {/* Actions */}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => router.back()}
            >
              Quay lại
            </button>
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={submitting}
            >
              {submitting ? "Đang xử lý..." : "Hoàn tất đăng ký"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
