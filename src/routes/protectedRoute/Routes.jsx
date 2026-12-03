import React from "react";
import ProfilePage from "../../features/auth/Profile.jsx";
import CreatePostForm from "../../features/createPostForm/CreatePostForm.jsx";

export const ProtectedRoutes = [
  {
    path: "/profile",
    element: <ProfilePage />,
  },
  {
    path: "/create-post",
    element: <CreatePostForm />,
  },
];
