import React from "react";
import { Outlet } from "react-router-dom";

// Layout component for /users routes
export default function Users() {
  return (
    <div>
      {/* You can add a common header/nav here */}
      <div>users页面</div>
      <Outlet />
    </div>
  );
}