import axios from "axios";
import Constants from "expo-constants";
import { clearSession, getToken } from "./session";

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;

  // In development the backend runs on the same computer as Expo, so reuse its address.
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (__DEV__ && host) return `http://${host}:5001`;

  console.warn("EXPO_PUBLIC_API_URL is not set, so the app cannot reach the server.");
  return undefined;
};

// A sleeping server on a free hosting plan can take about a minute to answer.
const api = axios.create({ baseURL: getBaseUrl(), timeout: 90000 });

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // The login has expired or is missing
    if (error.response?.status === 401) await clearSession();
    return Promise.reject(error);
  }
);

/** Starts a sleeping server while the user is still on the first screen. */
export const wakeServer = () => api.get("/health").catch(() => {});

export const getErrorMessage = (error) =>
  error.response?.data?.message ||
  (error.response
    ? "Something went wrong. Please try again."
    : "Can't reach the server. Check your connection and try again.");

export default api;
