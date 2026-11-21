import { authenticationControllerLogin } from "@/generated/auth/authentication/authentication";
import { LoginDto } from "@/generated/auth/model";

export const loginService = {
  login: async (data: LoginDto) => {
    return authenticationControllerLogin(data);
  },
};
