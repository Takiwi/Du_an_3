import { AuthenticationControllerLoginBody } from "@/generated/auth/zod/authentication/authentication";
import * as z from "zod";

export const loginSchema = AuthenticationControllerLoginBody.extend({
  email: z
    .string()
    .min(1, "Vui lòng nhập địa chỉ email")
    .email("Định dạng email không hợp lệ"),
  password: z
    .string()
    .min(8, "Mật khẩu phải chứa ít nhất 8 ký tự")
    .max(64, "Mật khẩu không được vượt quá 64 ký tự"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
