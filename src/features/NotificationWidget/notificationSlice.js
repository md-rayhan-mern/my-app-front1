import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import Api from "../../config/axios/ApiRequest.jsx";
import { NOTIFICATION_TYPES } from "../../constants/socialConstants.js";

// ১. পেজ লোড হলে ব্যাকএন্ড থেকে পুরনো নোটিফিকেশন ও আনরিড কাউন্ট আনা
export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async ({ page = 1, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const notificationsUrl = import.meta.env.VITE_NOTIFICATIONS;
      const response = await Api.get(
        `${notificationsUrl}?page=${page}&limit=${limit}`,
      );
      //console.log(response);
      return response?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "নোটিফিকেশন লোড করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ২. নির্দিষ্ট একটি নোটিফিকেশনে ক্লিক করলে সেটিকে রিড (isRead: true) করা

export const markNotificationAsRead = createAsyncThunk(
  "notifications/markSingleAsRead",
  async (notificationId, { rejectWithValue }) => {
    try {
      const notificationsReadUrl = import.meta.env.VITE_NOTIFICATIONS_READ;
      const response = await Api.patch(
        `${notificationsReadUrl}/${notificationId}/read`,
      );
      //console.log(response);
      return response?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "নোটিফিকেশন আপডেট করা যায়নি",
      );
    }
  },
);

// ৩. 'Mark all as read' বাটনে ক্লিক করলে সব আনরিড নোটিফিকেশন রিড করা
export const markAllNotificationsAsRead = createAsyncThunk(
  "notifications/markAllAsRead",
  async (_, { rejectWithValue }) => {
    try {
      const notificationsReadUrl = import.meta.env.VITE_NOTIFICATIONS_READ_ALL;
      const response = await Api.patch(notificationsReadUrl);
      console.log(response);

      console.log(response);
      return response?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "নোটিফিকেশন আপডেট করা যায়নি",
      );
    }
  },
);
const initialState = {
  items: [],
  unreadCount: 0,
  pagination: null,
  loading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    // সকেট (new_notification) থেকে রিয়েল-টাইম ডেটা এলে এটি কল হবে
    addRealTimeNotification: (state, action) => {
      const newNotif = action.payload;
      const isAlreadyExists = state.items.some(
        (item) => item._id === newNotif._id,
      );

      if (!isAlreadyExists) {
        state.items.unshift(newNotif);
        state.unreadCount += 1;
      }
    },
    // ইউজার লগআউট করলে স্টোর পরিষ্কার করা
    clearNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
      state.pagination = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchNotifications
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.notifications;
        state.unreadCount = action.payload.unreadCount;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // markSingleNotificationAsRead
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const updatedNotif = action.payload;
        const targetIndex = state.items.findIndex(
          (item) => item._id === updatedNotif._id,
        );
        if (targetIndex !== -1 && !state.items[targetIndex].isRead) {
          state.items[targetIndex].isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })

      // markAllNotificationsAsRead
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.items.forEach((item) => {
          item.isRead = true;
        });
        state.unreadCount = 0;
      });
  },
});

export const { addRealTimeNotification, clearNotifications } =
  notificationSlice.actions;

export default notificationSlice.reducer;
