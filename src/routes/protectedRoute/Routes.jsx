import React from "react";
import ProfilePage from "../../features/auth/Profile.jsx";
import CreatePost from "../../features/createPost/CreatePost.jsx";
import Friends from "../../features/friends/Friends.jsx";

export const ProtectedRoutes = [
  {
    path: "/profile",
    element: <ProfilePage />,
  },
  {
    path: "/friends",
    element: <Friends />,
  },
  {
    path: "/create-post",
    element: <CreatePost />,
  },
];
