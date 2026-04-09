import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });
import Navbar from "../../components/navbar/Navbar";
export const metadata = {
  title: "MyAnimeShop",
  description: "Shop bán vật phẩm về anime và manga tại Việt Nam",
};

export default function RootLayout({ children }) {
  return (
    <div>
      <Navbar />
      {children}
    </div>
  );
}
