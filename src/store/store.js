import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import postReducer from "../features/feed/feedSlice.js";
import reactions from "../features/reactions/reactionSlice.js";
import notificationReducer from "../features/NotificationWidget/notificationSlice.js";
import friendshipReducer from "../features/friends/friendsSlice.js";
import commentReducer from "../features/feed/commentSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postReducer,
    reactions: reactions,
    notifications: notificationReducer,
    friendship: friendshipReducer,
    comments: commentReducer,
  },
});
