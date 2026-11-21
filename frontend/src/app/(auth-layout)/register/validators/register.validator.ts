import { AuthenticationControllerRegisterBody } from "@/generated/auth/zod/authentication/authentication";
import * as z from "zod";

export const registerSchema = AuthenticationControllerRegisterBody.extend({
  username: z
    .string()
    .min(3, "Tên người dùng phải có ít nhất 3 ký tự")
    .max(30, "Tên người dùng tối đa 30 ký tự")
    .regex(/^[a-zA-Z0-9]+$/, "Tên người dùng chỉ bao gồm chữ cái và chữ số"),
  email: z
    .string()
    .min(1, "Vui lòng nhập địa chỉ email")
    .email("Định dạng email không hợp lệ"),
  password: z
    .string()
    .min(8, "Mật khẩu phải chứa ít nhất 8 ký tự")
    .max(64, "Mật khẩu không được dài quá 64 ký tự")
    .regex(/[A-Z]/, "Mật khẩu phải chứa ít nhất 1 chữ cái in hoa (A-Z)")
    .regex(/[a-z]/, "Mật khẩu phải chứa ít nhất 1 chữ cái thường (a-z)")
    .regex(/\d/, "Mật khẩu phải chứa ít nhất 1 chữ số (0-9)")
    .regex(
      /[@$!%*?&]/,
      "Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt (@$!%*?&)"
    ),
  confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu xác nhận không trùng khớp",
  path: ["confirmPassword"],
});

export type RegisterFormData = z.infer<typeof registerSchema>;
