import { Inter } from "next/font/google";
import NavbarSeller from "@/components/navbar_seller/navbar_seller";
import "./seller.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Seller Center - MyAnimeShop",
  description: "Manage your shop on MyAnimeShop",
};

export default function SellerLayout({ children }) {
  return (
    <div className={`seller-layout ${inter.className}`}>
      <NavbarSeller />
      <main className="seller-main">
        <div className="seller-content">
          {children}
        </div>
      </main>
    </div>
  );
}
