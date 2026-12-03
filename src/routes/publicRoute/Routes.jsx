import { Login } from "../../features/auth/loginSigninPage/Login.jsx";
import { Register } from "../../features/auth/loginSigninPage/Sign.jsx";
export const PublicRoutes = [
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
];
