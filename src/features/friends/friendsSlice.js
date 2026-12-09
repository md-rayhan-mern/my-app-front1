import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import Api from "../../config/axios/ApiRequest.jsx";

// ১. ফ্রেন্ড লিস্ট অথবা পেন্ডিং রিকোয়েস্ট লিস্ট আনা (?status=accepted বা ?status=pending)
export const fetchFriendList = createAsyncThunk(
  "friendship/fetchList",
  async (status = "accepted", { rejectWithValue }) => {
    try {
      const fetchFriendListUrl = import.meta.env.VITE_FRIENDS;
      const response = await Api.get(`${fetchFriendListUrl}?status=${status}`);
      //console.log(response);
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
      console.log(response);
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
      console.log(response);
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
      const response = await Api.delete(`${removeFriendshipUrl}/${friendId}`);
      console.log(response);
      return friendId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "ফ্রেন্ডশিপ বাতিল করতে সমস্যা হয়েছে",
      );
    }
  },
);
// ৫. পেজিনেশনসহ বাকি সব ইউজারদের তালিকা আনা (নতুন রিকোয়েস্ট পাঠানোর জন্য)
export const fetchAvailableUsers = createAsyncThunk(
  "friendship/fetchAvailableUsers",
  async ({ page = 1, limit = 12 } = {}, { rejectWithValue }) => {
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
  async ({ page = 1, limit = 12 } = {}, { rejectWithValue }) => {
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
//Initial state
const initialState = {
  friends: [], // গ্রহণ করা বন্ধুদের তালিকা
  pendingRequests: [], // আমার কাছে আসা পেন্ডিং রিকোয়েস্ট (এর .length দিয়েই কাউন্ট দেখাবেন)
  sentRequests: [], // আমি যাদের রিকোয়েস্ট পাঠিয়েছি তাদের ID
  availableUsers: [], // <-- নতুন: রিকোয়েস্ট পাঠানোর জন্য বাকি ইউজাররা
  availableMeta: { total: 0, page: 1, hasMore: false }, // <-- নতুন: পেজিনেশন তথ্য
  suggestions: [], // <-- নতুন: স্পেশাল সাজেশন
  suggestionsMeta: { total: 0, page: 1, hasMore: false }, // <-- নতুন: পেজিনেশন তথ্য
  loading: false,
  moreLoading: false, // <-- নতুন: 'See More' বাটনের লোডার
  actionLoading: false,
  error: null,
};
//Slice
const friendsSlice = createSlice({
  name: "friendship",
  initialState,
  reducers: {
    // সকেট থেকে রিয়েল-টাইম 'friend_request' এলে পেন্ডিং লিস্টে যোগ করার জন্য
    addRealTimeFriendRequest: (state, action) => {
      const notif = action.payload; // এতে sender অবজেক্ট থাকে
      if (!notif?.sender?._id) return;

      const exists = state.pendingRequests.some(
        (req) => req.friend?._id === notif.sender._id,
      );
      if (!exists) {
        state.pendingRequests.unshift({
          _id: notif._id,
          status: "pending",
          createdAt: notif.createdAt,
          friend: notif.sender, // { _id, name, email, profilePic }
        });
      }
    },
    clearFriendshipState: (state) => {
      state.friends = [];
      state.pendingRequests = [];
      state.sentRequests = [];
    },
  },
  extraReducers: (builder) => {
    // fetchFriendsOrRequests
    builder
      .addCase(fetchFriendList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFriendList.fulfilled, (state, action) => {
        console.log(action.payload);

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
        if (!state.sentRequests.includes(action.payload.recipientId)) {
          state.sentRequests.push(action.payload.recipientId);
        }
      })
      .addCase(sendFriendRequest.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // acceptFriendRequest
      .addCase(acceptFriendRequest.fulfilled, (state, action) => {
        const { requesterId } = action.payload;
        // পেন্ডিং লিস্ট থেকে খুঁজে বের করে ফ্রেন্ড লিস্টে নিয়ে যাওয়া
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

      // removeFriendship (Cancel / Reject / Unfriend)
      .addCase(removeFriendship.fulfilled, (state, action) => {
        const targetId = action.payload;
        state.pendingRequests = state.pendingRequests.filter(
          (req) => req.friend?._id !== targetId,
        );
        state.friends = state.friends.filter(
          (item) => item.friend?._id !== targetId,
        );
        state.sentRequests = state.sentRequests.filter((id) => id !== targetId);
      });
  },
});
export const { addRealTimeFriendRequest, clearFriendshipState } =
  friendsSlice.actions;
export default friendsSlice.reducer;
