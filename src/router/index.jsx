// src/router/index.jsx
import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "../views/login";
import Register from "../views/register";
import Forgot from "../views/forgot";
import Manager from "../views/manager";
import Merchant from "../views/merchant";
import Menu from "../views/users/menu";
import Users from "../views/users/Users";
import Searchresult from "../views/users/searchresult";
import HotelDetail from "../views/users/hoteldetails";

HotelDetail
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
  {
    path: "/manager",
    element: <Manager />,
  },
  {
    path: "/merchant",
    element: <Merchant />,
  },
  {
    path: "/users",
    element: <Users />,
    children: [
      { path: "", element: <Navigate to="menu" replace /> },
      { path: "menu", element: <Menu /> },
      { path: "searchresult", element: <Searchresult /> },
      { path: "hotelDetail/:hotelid", element: <HotelDetail /> },

    ],
  },
]);

export default router;
