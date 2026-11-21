"use client";

import { useSnackbar, VariantType } from "notistack";

export function useNotify() {
  const { enqueueSnackbar } = useSnackbar();

  const notify = (message: string, variant: VariantType) => {
    enqueueSnackbar(message, {
      variant,
      autoHideDuration: variant === "error" ? 6000 : 4000,
    });
  };

  return {
    success: (msg: string) => notify(msg, "success"),
    error: (msg: string) => notify(msg, "error"),
    warning: (msg: string) => notify(msg, "warning"),
    info: (msg: string) => notify(msg, "info"),
  };
}
