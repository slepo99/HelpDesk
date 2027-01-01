import { api } from "@/shared/api/client";
import type { IUser, IUserLogin, IUserRegister } from "./types";

const PATHS = {
  GET_ME: "/auth/me",
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout"
};

export const getMe = (): Promise<IUser> => {
  return api<IUser>(PATHS.GET_ME, {
    method: "GET",
  });
};

export const login = (data: IUserLogin) => {
  return api(PATHS.LOGIN, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const register = (data: IUserRegister) => {
  return api(PATHS.REGISTER, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const logout = () => {
  return api(PATHS.LOGOUT,{
    method: "POST"
  })
};
// export function useApi() {

//   return {
//     getMe,
//     register
//   };
// }
