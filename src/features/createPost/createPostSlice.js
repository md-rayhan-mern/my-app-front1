import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import Api from "../../config/axios/ApiRequest";

// ১. নতুন পোস্ট তৈরি করার Async Thunk

export const createNewPost = createAsyncThunk(
  "post/createNewPost",
  async (postData, { rejectWithValue }) => {
    try {
      // আপনার Axios Interceptor অটোমেটিক baseURL এবং JWT টোকেন যুক্ত করবে
      const postUrl = import.meta.env.VITE_POSTS;
      const response = await Api.post(postUrl, postData);
      console.log(response);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "পোস্ট তৈরি করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ২. প্রাথমিক স্টেট (Initial State)
const initialState = {
  posts: [], // নিউজফিডের সব পোস্ট এখানে থাকবে
  isLoading: false, // ফিড লোড হওয়ার স্টেট
  isSubmitting: false, // নতুন পোস্ট সাবমিট হওয়ার স্টেট (আপনার CreatePost বাটনের জন্য)
  error: null,
};

const postSlice = createSlice({
  name: "createPost",
  initialState,
  reducers: {
    clearPostError: (state) => {
      state.error = null;
    },
    // Socket.io দিয়ে অন্য কোনো ফ্রেন্ড নতুন পোস্ট করলে রিয়েল-টাইমে ফিডে যোগ করার জন্য
    addRealTimePost: (state, action) => {
      state.posts.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // পোস্ট সাবমিট শুরু হলে (Loading বাটন দেখাবে)
      .addCase(createNewPost.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      // পোস্ট সফলভাবে তৈরি হলে
      .addCase(createNewPost.fulfilled, (state, action) => {
        state.isSubmitting = false;
        // নতুন পোস্টটি নিউজফিডের একদম শুরুতে (উপরে) যোগ হবে
        state.posts.unshift(action.payload);
      })
      // পোস্ট তৈরি ব্যর্থ হলে
      .addCase(createNewPost.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      });
  },
});

export const { clearPostError, addRealTimePost } = postSlice.actions;
export default postSlice.reducer;
