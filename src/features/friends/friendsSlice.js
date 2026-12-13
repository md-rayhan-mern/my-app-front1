import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import Api from "../../config/axios/ApiRequest.jsx";

// ১. ফ্রেন্ড লিস্ট অথবা পেন্ডিং রিকোয়েস্ট লিস্ট আনা (?status=accepted বা ?status=pending)
export const fetchFriendList = createAsyncThunk(
  "friendship/fetchList",
  async (status = "accepted", { rejectWithValue }) => {
    try {
      const fetchFriendListUrl = import.meta.env.VITE_FRIENDS;
      const response = await Api.get(`${fetchFriendListUrl}?status=${status}`);
      return {
        status,
        data: response?.data || [],
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "তালিকা লোড করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ২. ফ্রেন্ড রিকোয়েস্ট পাঠানো
export const sendFriendRequest = createAsyncThunk(
  "friendship/sendRequest",
  async (recipientId, { rejectWithValue }) => {
    try {
      const sendFriendRequestUrl = import.meta.env.VITE_FRIEND_REQUESTS;
      const response = await Api.post(`${sendFriendRequestUrl}/${recipientId}`);
      return {
        recipientId,
        data: response?.data,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "ফ্রেন্ড রিকোয়েস্ট পাঠানো যায়নি",
      );
    }
  },
);

// ৩. ফ্রেন্ড রিকোয়েস্ট গ্রহণ (Accept) করা
export const acceptFriendRequest = createAsyncThunk(
  "friendship/acceptRequest",
  async (requesterId, { rejectWithValue }) => {
    try {
      const acceptFriendRequestUrl = import.meta.env.VITE_FRIEND_ACCEPT;
      const response = await Api.patch(
        `${acceptFriendRequestUrl}/${requesterId}`,
      );
      return {
        requesterId,
        data: response?.data,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "ফ্রেন্ড রিকোয়েস্ট গ্রহণ করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ৪. রিকোয়েস্ট বাতিল (Cancel/Reject) বা আনফ্রেন্ড করা
export const removeFriendship = createAsyncThunk(
  "friendship/remove",
  async (friendId, { rejectWithValue }) => {
    try {
      const removeFriendshipUrl = import.meta.env.VITE_FRIEND_REMOVE;
      await Api.delete(`${removeFriendshipUrl}/${friendId}`);
      return friendId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "ফ্রেন্ডশিপ বাতিল করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ৫. পেজিনেশনসহ বাকি সব ইউজারদের তালিকা আনা
export const fetchAvailableUsers = createAsyncThunk(
  "friendship/fetchAvailableUsers",
  async ({ page = 1, limit = 2 } = {}, { rejectWithValue }) => {
    try {
      const url =
        import.meta.env.VITE_AVAILABLE_USERS ||
        "/api/v1/friends/available-users";
      const response = await Api.get(`${url}?page=${page}&limit=${limit}`);
      return {
        page,
        users: response?.data || [],
        meta: response?.meta || { total: 0, page: 1, hasMore: false },
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "ইউজার তালিকা লোড করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ৬. পেজিনেশনসহ স্পেশাল ফ্রেন্ড সাজেশন আনা
export const fetchFriendSuggestions = createAsyncThunk(
  "friendship/fetchSuggestions",
  async ({ page = 1, limit = 5 } = {}, { rejectWithValue }) => {
    try {
      const url =
        import.meta.env.VITE_FRIEND_SUGGESTIONS ||
        "/api/v1/friends/suggestions";
      const response = await Api.get(`${url}?page=${page}&limit=${limit}`);
      return {
        page,
        suggestions: response?.data || [],
        meta: response?.meta || { total: 0, page: 1, hasMore: false },
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "সাজেশন লোড করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ৭. ফিল্টারসহ (all, friends, non_friends) ইউজার সার্চ করা
export const searchUsersThunk = createAsyncThunk(
  "friendship/searchUsers",
  async (
    { query, filter = "all", page = 1, limit = 12 },
    { rejectWithValue },
  ) => {
    try {
      const url =
        import.meta.env.VITE_FRIEND_SEARCH || "/api/v1/friends/search";
      const response = await Api.get(url, {
        params: { q: query, filter, page, limit },
      });
      return {
        page,
        users: response?.data || [],
        meta: response?.meta || { total: 0, page: 1, hasMore: false },
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "সার্চ করতে সমস্যা হয়েছে",
      );
    }
  },
);

const initialState = {
  friends: [],
  pendingRequests: [],
  sentRequests: [],
  availableUsers: [],
  availableMeta: { total: 0, page: 1, hasMore: false },
  suggestions: [],
  suggestionsMeta: { total: 0, page: 1, hasMore: false },
  loading: false,
  moreLoading: false,
  actionLoading: false,
  searchResults: [],
  searchMeta: { total: 0, page: 1, hasMore: false },
  searchLoading: false,
  error: null,
};

const friendsSlice = createSlice({
  name: "friendship",
  initialState,
  reducers: {
    addRealTimeFriendRequest: (state, action) => {
      const notif = action.payload;
      if (!notif?.sender?._id) return;

      const exists = state.pendingRequests.some(
        (req) => req.friend?._id === notif.sender._id,
      );
      if (!exists) {
        state.pendingRequests.unshift({
          _id: notif._id,
          status: "pending",
          createdAt: notif.createdAt,
          friend: notif.sender,
        });
      }
    },
    clearFriendshipState: (state) => {
      state.friends = [];
      state.pendingRequests = [];
      state.sentRequests = [];
      state.availableUsers = [];
      state.suggestions = [];
      state.searchResults = [];
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchMeta = { total: 0, page: 1, hasMore: false };
      state.searchLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchFriendList
      .addCase(fetchFriendList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFriendList.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.status === "pending") {
          state.pendingRequests = action.payload.data;
        } else {
          state.friends = action.payload.data;
        }
      })
      .addCase(fetchFriendList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // sendFriendRequest
      .addCase(sendFriendRequest.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(sendFriendRequest.fulfilled, (state, action) => {
        state.actionLoading = false;
        const { recipientId } = action.payload;
        if (!state.sentRequests.includes(recipientId)) {
          state.sentRequests.push(recipientId);
        }
      })
      .addCase(sendFriendRequest.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // acceptFriendRequest
      .addCase(acceptFriendRequest.fulfilled, (state, action) => {
        const { requesterId } = action.payload;
        const acceptedItem = state.pendingRequests.find(
          (req) => req.friend?._id === requesterId,
        );
        state.pendingRequests = state.pendingRequests.filter(
          (req) => req.friend?._id !== requesterId,
        );
        if (acceptedItem) {
          state.friends.unshift({ ...acceptedItem, status: "accepted" });
        }
      })

      // removeFriendship
      .addCase(removeFriendship.fulfilled, (state, action) => {
        const targetId = action.payload;
        state.pendingRequests = state.pendingRequests.filter(
          (req) => req.friend?._id !== targetId,
        );
        state.friends = state.friends.filter(
          (item) => item.friend?._id !== targetId,
        );
        state.sentRequests = state.sentRequests.filter((id) => id !== targetId);
      })

      // fetchAvailableUsers
      .addCase(fetchAvailableUsers.pending, (state, action) => {
        if (action.meta.arg?.page > 1) {
          state.moreLoading = true;
        } else {
          state.loading = true;
        }
      })
      .addCase(fetchAvailableUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.moreLoading = false;
        const { page, users, meta } = action.payload;
        state.availableUsers =
          page === 1 ? users : [...state.availableUsers, ...users];
        state.availableMeta = meta;
      })
      .addCase(fetchAvailableUsers.rejected, (state, action) => {
        state.loading = false;
        state.moreLoading = false;
        state.error = action.payload;
      })

      // fetchFriendSuggestions
      .addCase(fetchFriendSuggestions.pending, (state, action) => {
        if (action.meta.arg?.page > 1) {
          state.moreLoading = true;
        } else {
          state.loading = true;
        }
      })
      .addCase(fetchFriendSuggestions.fulfilled, (state, action) => {
        state.loading = false;
        state.moreLoading = false;
        const { page, suggestions, meta } = action.payload;
        state.suggestions =
          page === 1 ? suggestions : [...state.suggestions, ...suggestions];
        state.suggestionsMeta = meta;
      })
      .addCase(fetchFriendSuggestions.rejected, (state, action) => {
        state.loading = false;
        state.moreLoading = false;
        state.error = action.payload;
      })
      // searchUsersThunk
      .addCase(searchUsersThunk.pending, (state) => {
        state.searchLoading = true;
        state.error = null;
      })
      .addCase(searchUsersThunk.fulfilled, (state, action) => {
        state.searchLoading = false;
        const { page, users, meta } = action.payload;
        state.searchResults =
          page === 1 ? users : [...state.searchResults, ...users];
        state.searchMeta = meta;
      })
      .addCase(searchUsersThunk.rejected, (state, action) => {
        state.searchLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  addRealTimeFriendRequest,
  clearFriendshipState,
  clearSearchResults,
} = friendsSlice.actions;
export default friendsSlice.reducer;
