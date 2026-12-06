import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import postReducer from "../features/feed/feedSlice.js";
import reactions from "../features/reactions/reactionSlice.js";
import createPost from "../features/createPost/createPostSlice.js";
import notificationReducer from "../features/NotificationWidget/notificationSlice.js";
import friendshipReducer from "../features/friends/friendsSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postReducer,
    reactions: reactions,
    createPost: createPost,
    notifications: notificationReducer,
    friendship: friendshipReducer,
  },
});
