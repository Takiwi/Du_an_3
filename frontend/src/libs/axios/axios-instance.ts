import axios, { AxiosRequestConfig } from "axios";

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> =>
  instance(config).then((res) => res.data);
