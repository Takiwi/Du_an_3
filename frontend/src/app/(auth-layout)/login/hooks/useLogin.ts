"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNotify } from "@/components/ui";
import { parseApiError } from "@/libs/utils/api-error.util";
import { useAuth } from "@/libs/context/auth.context";
import { useAuthenticationControllerLogin } from "@/generated/auth/authentication/authentication";
import { loginSchema, LoginFormData } from "../validators/login.validator";

export function useLogin() {
  const router = useRouter();
  const notify = useNotify();
  const auth = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onTouched",
  });

  const { mutate: loginMutate, isPending } = useAuthenticationControllerLogin({
    mutation: {
      onSuccess: (response: any) => {
        const token = response?.data?.accessToken || "mock-jwt-token";
        const email = form.getValues("email");
        const username = email.split("@")[0] || "User";
        auth.login(token, {
          id: response?.data?.userId || "user-id",
          username: username.charAt(0).toUpperCase() + username.slice(1),
          email: email,
          avatarUrl: "/Marin_Kitagawa.jpg",
          role: "USER",
        });
        notify.success("Đăng nhập thành công! Đang chuyển hướng...");
        setTimeout(() => {
          router.push("/");
          router.refresh();
        }, 800);
      },
      onError: (error) => {
        const message = parseApiError(error, "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.");
        notify.error(message);
      },
    },
  });

  const onSubmit = form.handleSubmit((values: LoginFormData) => {
    loginMutate({
      data: {
        email: values.email.trim().toLowerCase(),
        password: values.password,
      },
    });
  });

  const toggleShowPassword = () => setShowPassword((prev) => !prev);

  return {
    form,
    isPending,
    showPassword,
    toggleShowPassword,
    onSubmit,
  };
}
