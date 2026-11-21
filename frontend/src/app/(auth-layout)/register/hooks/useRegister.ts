"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNotify } from "@/components/ui";
import { parseApiError } from "@/libs/utils/api-error.util";
import { useAuthenticationControllerRegister } from "@/generated/auth/authentication/authentication";
import { registerSchema, RegisterFormData } from "../validators/register.validator";

export function useRegister() {
  const router = useRouter();
  const notify = useNotify();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const passwordValue = form.watch("password") || "";
  const reqLength = passwordValue.length >= 8 && passwordValue.length <= 64;
  const reqUpper = /[A-Z]/.test(passwordValue);
  const reqLower = /[a-z]/.test(passwordValue);
  const reqNumber = /\d/.test(passwordValue);
  const reqSpecial = /[@$!%*?&]/.test(passwordValue);

  const { mutate: registerMutate, isPending } = useAuthenticationControllerRegister({
    mutation: {
      onSuccess: () => {
        notify.success("Đăng ký tài khoản thành công! Đang chuyển hướng sang đăng nhập...");
        setTimeout(() => {
          router.push("/login");
        }, 1200);
      },
      onError: (error) => {
        const message = parseApiError(error, "Đăng ký thất bại. Vui lòng thử lại sau.");
        notify.error(message);
      },
    },
  });

  const onSubmit = form.handleSubmit((values: RegisterFormData) => {
    registerMutate({
      data: {
        username: values.username.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      },
    });
  });

  const toggleShowPassword = () => setShowPassword((prev) => !prev);
  const toggleShowConfirmPassword = () => setShowConfirmPassword((prev) => !prev);

  return {
    form,
    isPending,
    showPassword,
    showConfirmPassword,
    toggleShowPassword,
    toggleShowConfirmPassword,
    passwordCriteria: {
      reqLength,
      reqUpper,
      reqLower,
      reqNumber,
      reqSpecial,
    },
    onSubmit,
  };
}
