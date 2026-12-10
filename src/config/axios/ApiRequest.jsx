import axios from "axios";
import { store } from "../../store/store.js";
import { setCredentials, logout } from "../../features/auth/authSlice.js";

// ১. .env থেকে কমা (,) দিয়ে দুটি URL আলাদা করা হলো
const urls = import.meta.env.VITE_BASE_URL?.split(",") || [];
const refreshUrls = import.meta.env.VITE_REFRESHTOKEN_URL?.split(",") || [];
// ২. প্রোডাকশন (Vercel) হলে ২য় URL নেবে, আর লোকাল হলে ১ম URL নেবে
const baseUrl = import.meta.env.PROD
  ? "https://my-app-server1.onrender.com"
  : urls[0]?.trim() || "http://localhost:4000";

// ২. প্রোডাকশন (Vercel) হলে ২য় URL নেবে, আর লোকাল হলে ১ম URL নেবে
const refreshTokenUrl = import.meta.env.PROD
  ? "https://my-app-server1.onrender.com/api/v1/refresh-token"
  : refreshUrls[0]?.trim() || "http://localhost:4000/api/v1/refresh-token";

//console.log(refreshTokenUrl);

const api = axios.create({
  baseURL: baseUrl,
  timeout: 15000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// --- একাধিক 401 রিকোয়েস্ট একসাথে সামলানোর জন্য Queue ভেরিয়েবল ---
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(
  (config) => {
    const accessToken = store.getState().auth.token;
    //console.log(accessToken);

    // const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    if (config.data instanceof FormData) {
      // নতুন ও পুরনো সব Axios ভার্সনে Content-Type সরিয়ে multipart/form-data সেট করার নিরাপদ উপায়
      if (typeof config.headers.delete === "function") {
        config.headers.delete("Content-Type");
      } else {
        delete config.headers["Content-Type"];
      }
      config.timeout = 120000;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    //console.log(response);

    return response?.data;
  },
  async (error) => {
    const originalRequest = error.config;
    const isAuthRequest =
      originalRequest?.url?.includes("/login") ||
      originalRequest?.url?.includes("/register") ||
      originalRequest?.url?.includes("/refresh-token");
    // যদি 401 এরর আসে এবং রিকোয়েস্টটি আগে রি-ট্রাই (retry) করা না হয়ে থাকে
    if (
      (error.response?.status === 401 || error.response?.status === 403) &&
      !originalRequest._retry &&
      !isAuthRequest
    ) {
      // ১. যদি ইতিমধ্যে অন্য একটি রিকোয়েস্ট টোকেন রিফ্রেশ করতে গিয়ে থাকে, তবে এটি কিউতে অপেক্ষা করবে
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }
      originalRequest._retry = true; // ইনফিনিট লুপ আটকানোর জন্য ফ্ল্যাগ
      isRefreshing = true; // ২. দরজা লক করে দেওয়া হলো, যাতে আর কেউ এখন রিফ্রেশ কল না করে
      try {
        // ব্যাকএন্ডে রিফ্রেশ টোকেন রিকোয়েস্ট পাঠানো (কুকি অটোমেটিক যাবে)
        // নোট: এখানে মূল axios ব্যবহার করা ভালো, যাতে ইন্টারসেপ্টর লুপে না পড়ে
        const response = await axios.post(
          refreshTokenUrl,
          {},
          { withCredentials: true },
        );
        //console.log(response?.data);

        const newAccessToken = response?.data?.data?.accessToken;
        if (!newAccessToken) {
          throw new Error("No access token returned from refresh endpoint");
        }
        //console.log(newAccessToken);
        // নতুন Access Token দিয়ে Redux Store আপডেট করা
        store.dispatch(setCredentials({ token: newAccessToken }));
        // অপেক্ষমাণ বাকি সব রিকোয়েস্টকে নতুন টোকেন দিয়ে চালু করে দেওয়া
        processQueue(null, newAccessToken);
        // ফেইল হওয়া রিকোয়েস্টের হেডারে নতুন টোকেন বসানো
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // রিফ্রেশ টোকেনও এক্সপায়ার হয়ে গেলে ইউজারকে লগআউট করে দেওয়া
        store.dispatch(logout());
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
