import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { LeftOutlined } from "@ant-design/icons";
const Header = () => {
  const navigate = useNavigate();
  return (
    <>
      <div
        style={{
          background: "#ffffff",
          textAlign: "center",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: " 0px 9px 30px 3px rgb(0 0 0 / 15%)",
          borderRadius: "10px 10px 0 0",
          width: "100%",
          position: "sticky",
          height: "22px",
          top: "5px",
        }}
      >
        <LeftOutlined
          onClick={() => navigate(-1)}
          style={{ fontSize: "16px", color: "#000000" }}
        />
        <span style={{ fontSize: "16px", fontWeight: "bold", flex: 1 }}>
          易宿酒店预订平台
        </span>
      </div>
    </>
  );
};
// Layout component for /users routes
export default function Users() {
  return (
    <div>
      <Header />
      <div
        style={{
          width: "100%",
          background: "rgb(0,0,0,%)",
          overflow: "auto",
          position: "relative",
        }}
      >
        <Outlet />
      </div>
    </div>
  );
}
