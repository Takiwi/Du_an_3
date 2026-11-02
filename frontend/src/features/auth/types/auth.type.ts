import {
  AuthenticationControllerLoginBody,
  AuthenticationControllerLoginResponse,
} from "@/api/generated/auth/zod/authentication/authentication";
import z from "zod";

// form
export type LoginFormValues = z.infer<typeof AuthenticationControllerLoginBody>;

// request

// response
export type LoginResponseType = z.infer<
  typeof AuthenticationControllerLoginResponse
>;
