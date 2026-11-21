import { Metadata } from "next";
import RegisterForm from "./widgets/RegisterForm";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản | AnimeWaifu",
  description:
    "Tạo tài khoản AnimeWaifu để xem anime vietsub chất lượng cao và cập nhật những bộ phim mới nhất.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
