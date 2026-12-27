import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import Api from "../../config/axios/ApiRequest";

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (userCredentials, { rejectWithValue }) => {
    try {
      const loginUrl = import.meta.env.VITE_LOGIN_USER;
      const response = await Api.post(loginUrl, userCredentials);
      // console.log(response?.data.user);
      //console.log(response?.data.accessToken);

      if (response?.data?.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      if (response?.data?.accessToken) {
        localStorage.setItem("accessToken", response.data.accessToken);
      }
      return response;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "custom error correction now",
      );
    }
  },
);

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      const logoutUrl =
        import.meta.env.VITE_LOGOUT_USER || "/api/v1/auth/logout";
      // কাস্টম Api ইনস্ট্যান্স ব্যবহার করছি যাতে হেডারে Access Token এবং সাথে কুকি যায়
      const response = await Api.post(logoutUrl);
      return response;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Logout failed");
    }
  },
);
// সাইনআপ API কল (Thunk)
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const registerUrl =
        import.meta.env.VITE_CREATE_USER || "/api/v1/users/register";
      const response = await Api.post(registerUrl, userData);

      // সাইনআপের পর সাথে সাথে অটো-লগইন করাতে চাইলে:
      if (response?.data?.user) {
        console.log(response?.data?.user);

        localStorage.setItem("user", JSON.stringify(response.data.user));
        if (response?.data?.accessToken) {
          localStorage.setItem("accessToken", response.data.accessToken);
        }
      }
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Registration failed!",
      );
    }
  },
);
// ✅ ১. প্রোফাইল পিকচার আপলোড Thunk
export const updateProfilePic = createAsyncThunk(
  "auth/updateProfilePic",
  async (formData, { rejectWithValue }) => {
    try {
      const url = import.meta.env.VITE_PROFILEPIC_UPDATE;
      const response = await Api.patch(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // আপডেটেড ইউজার localStorage-এ সেভ করা
      if (response?.data?.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      return response;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to update profile picture!",
      );
    }
  },
);
// ✅ ২. কভার ফটো আপলোড Thunk
export const updateCoverPhoto = createAsyncThunk(
  "auth/updateCoverPhoto",
  async (formData, { rejectWithValue }) => {
    try {
      const url = import.meta.env.VITE_COVERPHOTO_UPDATE;
      const response = await Api.patch(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // আপডেটেড ইউজার localStorage-এ সেভ করা
      if (response?.data?.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      return response;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to update cover photo!",
      );
    }
  },
);
const storedUser = JSON.parse(localStorage.getItem("user") || "null");
const storedToken = localStorage.getItem("accessToken") || null;
const initialState = {
  isAuthenticated: !!localStorage.getItem("user"), //!!storedUser?.token,
  loading: false,
  mediaLoading: false,
  message: null,
  user: storedUser,
  token: storedToken,
  error: null,
};
//console.log(initialState);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // এই অ্যাকশনটি টোকেন এবং ইউজার ডাটা সেট করবে
    setCredentials: (state, action) => {
      // সেফটি চেক: payload না থাকলে ক্র্যাশ করবে না
      if (!action.payload) return;
      //console.log(action?.payload.token);
      const { user, token } = action.payload;

      if (user) {
        state.user = user;
      }
      if (token) {
        state.token = token;
        localStorage.setItem("accessToken", token);
      }
      state.isAuthenticated = true;
    },
    logout: (state) => {
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.message = "Logout Success";
      state.error = null;
    },
    // নতুন যোগ করুন: টোস্ট মেসেজ দেখানোর পর মেসেজ/এরর ক্লিয়ার করার জন্য
    clearAuthStatus: (state) => {
      state.message = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        // console.log(action?.payload?.data?.user);
        //console.log(action.payload?.message);

        state.loading = false;
        state.isAuthenticated = true;
        state.user = action?.payload?.data?.user;
        state.token = action?.payload?.data?.accessToken || null;
        state.message = action.payload?.message;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        authSlice.caseReducers.logout(state); // সরাসরি উপরের logout রিডিউসারটিকেই কল করা হলো
      })
      .addCase(logoutUser.rejected, (state) => {
        authSlice.caseReducers.logout(state); // সার্ভার এরর দিলেও ফ্রন্টএন্ড থেকে লগআউট হবে
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        console.log(action?.payload?.message);

        state.loading = false;
        state.isAuthenticated = true;
        state.user = action?.payload?.data?.user;
        state.token = action?.payload?.data?.accessToken || null;
        state.message = action.payload?.message;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Profile Pic Upload Cases
      .addCase(updateProfilePic.pending, (state) => {
        state.mediaLoading = true;
        state.message = null;
        state.error = null;
      })
      .addCase(updateProfilePic.fulfilled, (state, action) => {
        state.mediaLoading = false;
        if (action?.payload?.data?.user) {
          state.user = action.payload.data.user;
        }
        state.message = action.payload?.message;
      })
      .addCase(updateProfilePic.rejected, (state, action) => {
        state.mediaLoading = false;
        state.error = action.payload;
      })

      // Cover Photo Upload Cases
      .addCase(updateCoverPhoto.pending, (state) => {
        state.mediaLoading = true;
        state.message = null;
        state.error = null;
      })
      .addCase(updateCoverPhoto.fulfilled, (state, action) => {
        state.mediaLoading = false;
        if (action?.payload?.data?.user) {
          state.user = action.payload.data.user;
        }
        state.message = action.payload?.message;
      })
      .addCase(updateCoverPhoto.rejected, (state, action) => {
        state.mediaLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setCredentials, logout, clearAuthStatus } = authSlice.actions;
export default authSlice.reducer;
