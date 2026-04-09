import NavbarUser from "@/components/navbar_user/Navbar_user";
import Footer from "@/components/footer/footer";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function HomepageLayout({ children }) {
  return (
    <div className="page-wrapper">
      <NavbarUser />
      <main className="main-content">
        {children}
      </main>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={2000} />
    </div>
  );
}
