import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import Api from "../../config/axios/ApiRequest";
import { toggleReaction } from "../reactions/reactionSlice"; // আপনার reactionSlice-এর সঠিক পাথ দিন

const COMMENTS_URI = import.meta.env.VITE_COMMENTS || "/comments";

// ১. পোস্টের মূল কমেন্ট বা কোনো কমেন্টের রিপ্লাই লোড করার AsyncThunk
export const fetchComments = createAsyncThunk(
  "comments/fetchComments",
  async (
    { postId, parentCommentId = null, page = 1, limit = 10 },
    { rejectWithValue },
  ) => {
    try {
      const response = await Api.get(`${COMMENTS_URI}/${postId}`, {
        params: { parentCommentId, page, limit },
      });
      // ApiRequest.js ইতিমধ্যেই response.data দেয়, তাই আসল ডেটা response.data-এর ভেতর থাকে
      const rawData = response?.data !== undefined ? response.data : response;

      // Render-এ পুরনো কোড (Array) বা নতুন কোড ({ comments, pagination })—উভয়ই সাপোর্ট করবে
      const comments = Array.isArray(rawData)
        ? rawData
        : rawData?.comments || [];
      const pagination = Array.isArray(rawData)
        ? { hasMore: false }
        : rawData?.pagination || {};

      return {
        postId,
        parentCommentId,
        page,
        comments,
        pagination,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "কমেন্ট লোড করতে সমস্যা হয়েছে",
      );
    }
  },
);

// ২. নতুন কমেন্ট বা রিপ্লাই তৈরি করার AsyncThunk
export const addComment = createAsyncThunk(
  "comments/addComment",
  async ({ postId, content, parentCommentId = null }, { rejectWithValue }) => {
    try {
      const response = await Api.post(COMMENTS_URI, {
        postId,
        content,
        parentCommentId,
      });
      const commentData =
        response?.data !== undefined ? response.data : response;
      return {
        postId,
        parentCommentId,
        comment: commentData,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "কমেন্ট যোগ করা যায়নি",
      );
    }
  },
);

const initialState = {
  // { [postId]: { items: [], page: 1, hasMore: false, loading: false, isExpanded: false } }
  byPost: {},
  // { [parentCommentId]: { items: [], page: 1, hasMore: false, loading: false } }
  repliesByComment: {},
  submittingKey: null,
  error: null,
};

const commentSlice = createSlice({
  name: "comments",
  initialState,
  reducers: {
    // পোস্ট কার্ডের প্রিভিউ কমেন্টগুলো (latestComments) স্লাইসে সিঙ্ক করার জন্য
    seedPreviewComments: (state, action) => {
      const { postId, comments = [] } = action.payload;

      if (!state.byPost[postId]) {
        state.byPost[postId] = {
          items: comments,
          page: 1,
          hasMore: false,
          loading: false,
          isExpanded: false,
        };
      }
    },
    // লগআউট করলে কমেন্ট স্টেট রিসেট করার জন্য
    resetComments: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // ১. কমেন্ট বা রিপ্লাই লোডিং স্টেট
      .addCase(fetchComments.pending, (state, action) => {
        const { postId, parentCommentId } = action.meta.arg;
        const targetMap = parentCommentId
          ? state.repliesByComment
          : state.byPost;
        const key = parentCommentId || postId;

        if (!targetMap[key]) {
          targetMap[key] = {
            items: [],
            page: 1,
            hasMore: false,
            loading: true,
            ...(parentCommentId ? {} : { isExpanded: true }),
          };
        } else {
          targetMap[key].loading = true;
        }
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        const {
          postId,
          parentCommentId,
          page,
          comments = [],
          pagination,
        } = action.payload;
        const targetMap = parentCommentId
          ? state.repliesByComment
          : state.byPost;
        const key = parentCommentId || postId;
        const target = targetMap[key];

        if (!target) return;

        if (page === 1) {
          if (comments.length > 0) {
            target.items = comments;
          }
        } else {
          const existingIds = new Set(target.items.map((c) => c._id));
          target.items.push(...comments.filter((c) => !existingIds.has(c._id)));
        }

        target.page = page;
        target.hasMore = pagination?.hasMore || false;
        target.loading = false;
        if (!parentCommentId) target.isExpanded = true;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        const { postId, parentCommentId } = action.meta.arg;
        const targetMap = parentCommentId
          ? state.repliesByComment
          : state.byPost;
        const key = parentCommentId || postId;

        if (targetMap[key]) {
          targetMap[key].loading = false;
        }
        state.error = action.payload || action.error?.message;
      })

      // ২. নতুন কমেন্ট বা রিপ্লাই যোগ করা
      .addCase(addComment.pending, (state, action) => {
        const { postId, parentCommentId } = action.meta.arg;
        state.submittingKey = parentCommentId || postId;
        state.error = null;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.submittingKey = null;
        const { postId, parentCommentId, comment } = action.payload;

        if (parentCommentId) {
          if (!state.repliesByComment[parentCommentId]) {
            state.repliesByComment[parentCommentId] = {
              items: [comment],
              page: 1,
              hasMore: false,
              loading: false,
            };
          } else {
            state.repliesByComment[parentCommentId].items.push(comment);
          }

          // মূল কমেন্টের repliesCount ১ বাড়ানো
          const mainComment = state.byPost[postId]?.items.find(
            (c) => c._id === parentCommentId,
          );
          if (mainComment) {
            mainComment.repliesCount = (mainComment.repliesCount || 0) + 1;
          }
        } else {
          if (!state.byPost[postId]) {
            state.byPost[postId] = {
              items: [comment],
              page: 1,
              hasMore: false,
              loading: false,
              isExpanded: false,
            };
          } else {
            state.byPost[postId].items.push(comment);
          }
        }
      })
      .addCase(addComment.rejected, (state, action) => {
        state.submittingKey = null;
        state.error = action.payload || action.error?.message;
      })

      // ৩. reactionSlice থেকে কমেন্ট/রিপ্লাইয়ের রিঅ্যাকশন আপডেট সিঙ্ক করা
      .addCase(toggleReaction.fulfilled, (state, action) => {
        const { targetId, targetType, data } = action.payload;
        if (targetType !== "Comment" || !data) return;

        const updateReaction = (group) => {
          const found = group.items?.find((c) => c._id === targetId);
          if (found) {
            found.reactionCounts = data.reactionCounts;
            found.userReaction = data.userReaction;
          }
        };

        Object.values(state.byPost).forEach(updateReaction);
        Object.values(state.repliesByComment).forEach(updateReaction);
      });
  },
});

export const { seedPreviewComments, resetComments } = commentSlice.actions;
export default commentSlice.reducer;
