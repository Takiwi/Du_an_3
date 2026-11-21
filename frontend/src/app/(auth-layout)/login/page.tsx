import { Metadata } from "next";
import LoginForm from "./widgets/loginForm";

export const metadata: Metadata = {
  title: "Đăng nhập tài khoản | AnimeWaifu",
  description:
    "Đăng nhập tài khoản AnimeWaifu để tiếp tục xem phim hoạt hình anime vietsub chất lượng cao.",
};

export default function LoginPage() {
  return <LoginForm />;
}
