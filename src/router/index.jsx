// src/router/index.jsx
import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "../views/login";
import Register from "../views/register";
import Forgot from "../views/forgot";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/forgot",
    element: <Forgot />,
  },
]);

export default router;
