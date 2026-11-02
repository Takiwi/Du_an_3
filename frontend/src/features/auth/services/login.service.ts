import { AuthenticationControllerLoginResponse } from "@/api/generated/auth/zod/authentication/authentication";
import { parseResponse } from "@/libs/utils/parseResponse.util";

export function LoginSuccess(rawData: unknown) {
  const response = parseResponse(
    AuthenticationControllerLoginResponse,
    rawData,
  );
}
