import { authenticationControllerRegister } from "@/generated/auth/authentication/authentication";
import { CreateUserDto } from "@/generated/auth/model";

export const registerService = {
  register: async (data: CreateUserDto) => {
    return authenticationControllerRegister(data);
  },
};
