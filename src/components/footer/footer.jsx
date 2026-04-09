"use client";
import Link from "next/link";
import "./footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* About Column */}
          <div className="footer-column">
            <h4>Về MyAnimeShop</h4>
            <div className="footer-links">
              <Link href="/introduction" className="footer-link">
                Giới thiệu
              </Link>
              <Link href="/contact" className="footer-link">
                Liên hệ
              </Link>
              <Link href="/term" className="footer-link">
                Điều khoản sử dụng
              </Link>
              <Link href="/privacy" className="footer-link">
                Chính sách bảo mật
              </Link>
            </div>
          </div>

          {/* Categories Column */}
          <div className="footer-column">
            <h4>Danh mục</h4>
            <div className="footer-links">
              <Link href="/homepage/category/1" className="footer-link">
                Mô hình
              </Link>
              <Link href="/homepage/category/2" className="footer-link">
                Trang phục
              </Link>
              <Link href="/homepage/category/3" className="footer-link">
                Dụng cụ học tập
              </Link>
              <Link href="/homepage/category/4" className="footer-link">
                Trang sức
              </Link>
              <Link href="/homepage/category/5" className="footer-link">
                Văn phòng phẩm
              </Link>
            </div>
          </div>

          {/* Support Column */}
          <div className="footer-column">
            <h4>Hỗ trợ khách hàng</h4>
            <div className="footer-links">
              <Link href="/homepage/order_managment" className="footer-link">
                Theo dõi đơn hàng
              </Link>
              <Link href="/shipping" className="footer-link">
                Chính sách vận chuyển
              </Link>
              <Link href="/returns" className="footer-link">
                Đổi trả & hoàn tiền
              </Link>
              <Link href="/faq" className="footer-link">
                Câu hỏi thường gặp
              </Link>
            </div>
          </div>

          {/* Contact Column */}
          <div className="footer-column">
            <h4>Liên hệ</h4>
            <div className="footer-contact">
              <div className="footer-contact-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>268 Lý Thường Kiệt, Phường 14, Quận 10, TP.HCM</span>
              </div>
              <div className="footer-contact-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <span>support@myanimeshop.vn</span>
              </div>
              <div className="footer-contact-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>1900-xxxx (8:00 - 22:00)</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="footer-social">
              <a href="#" className="footer-social-link" title="Facebook">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a href="#" className="footer-social-link" title="Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a href="#" className="footer-social-link" title="YouTube">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="white" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © 2024 MyAnimeShop. Tất cả quyền được bảo lưu.
          </p>
          <div className="footer-legal">
            <Link href="/term">Điều khoản</Link>
            <Link href="/privacy">Bảo mật</Link>
            <Link href="/cookies">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
