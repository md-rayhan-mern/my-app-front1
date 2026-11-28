import React from "react";
import ProfilePage from "../../views/profile/ui/Profile";
import CreatePostForm from "../../views/pages/createPostForm/CreatePostForm.jsx";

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
