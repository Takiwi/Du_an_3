import { AxiosError } from "axios";

export interface ApiErrorResponse {
  message?: string;
  error?: string | { code?: string; message?: string };
  statusCode?: number;
  errors?: Array<{ field: string; constraints: string[] }>;
}

const ERROR_MESSAGE_MAP: Record<string, string> = {
  // Auth errors
  INVALID_CREDENTIALS: "Email hoặc mật khẩu không chính xác.",
  USER_NOT_FOUND: "Tài khoản không tồn tại trên hệ thống.",
  EMAIL_EXISTED: "Địa chỉ email này đã được sử dụng.",
  USER_ALREADY_EXISTS: "Tên người dùng hoặc email này đã tồn tại.",
  ACCOUNT_LOCKED: "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.",
  EMAIL_UNVERIFIED: "Email chưa được xác thực. Vui lòng kiểm tra hộp thư của bạn.",
  INVALID_PASSWORD: "Mật khẩu không chính xác.",
  PASSWORD_FORMAT: "Mật khẩu không thỏa mãn tiêu chuẩn bảo mật.",
  TOKEN_MISSING: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  INVALID_TOKEN: "Mã xác thực không hợp lệ hoặc đã hết hạn.",

  // Common errors
  INSUFFICIENT_PERMISSION: "Bạn không có quyền thực hiện hành động này.",
  TOO_MANY_REQUESTS: "Thao tác quá nhanh. Vui lòng thử lại sau giây lát.",
  INTERNAL_SERVER_ERROR: "Lỗi hệ thống máy chủ. Vui lòng thử lại sau.",
};

/**
 * Trích xuất và ánh xạ mã lỗi từ API response sang thông điệp tiếng Việt thân thiện
 */
export function parseApiError(error: unknown, fallbackMessage = "Đã xảy ra lỗi. Vui lòng thử lại."): string {
  if (!error) return fallbackMessage;

  // Trường hợp AxiosError
  if (typeof error === "object" && error !== null && "isAxiosError" in error) {
    const axiosErr = error as AxiosError<ApiErrorResponse>;

    // Lỗi mạng hoặc không kết nối được server
    if (axiosErr.code === "ERR_NETWORK" || !axiosErr.response) {
      return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra đường truyền mạng.";
    }

    const data = axiosErr.response.data;

    // 1. Kiểm tra validation errors dạng mảng
    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      const firstError = data.errors[0];
      if (firstError?.constraints && firstError.constraints.length > 0) {
        return firstError.constraints[0];
      }
    }

    // 2. Kiểm tra message hoặc error code
    const rawMessage = data?.message;
    if (typeof rawMessage === "string") {
      if (ERROR_MESSAGE_MAP[rawMessage]) {
        return ERROR_MESSAGE_MAP[rawMessage];
      }
      return rawMessage;
    }

    const errorCode = typeof data?.error === "object" ? data?.error?.code : data?.error;
    if (typeof errorCode === "string" && ERROR_MESSAGE_MAP[errorCode]) {
      return ERROR_MESSAGE_MAP[errorCode];
    }

    // 3. Fallback theo HTTP status code
    const status = axiosErr.response.status;
    if (status === 401) return "Email hoặc mật khẩu không chính xác.";
    if (status === 403) return "Bạn không có quyền thực hiện thao tác này.";
    if (status === 404) return "Không tìm thấy dữ liệu yêu cầu.";
    if (status === 409) return "Dữ liệu bị trùng lặp trong hệ thống.";
    if (status === 429) return "Thao tác quá thường xuyên. Vui lòng chờ giây lát.";
    if (status >= 500) return "Lỗi hệ thống máy chủ. Vui lòng thử lại sau.";
  }

  // Trường hợp Error object thông thường
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
}
