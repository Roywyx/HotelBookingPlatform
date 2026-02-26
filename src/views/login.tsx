//商家和管理员登录页面
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import {
  LoginForm,
  ProConfigProvider,
  ProFormCheckbox,
  ProFormText,
  ProFormSelect
} from "@ant-design/pro-components";
import { ConfigProvider, theme } from "antd";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const { token } = theme.useToken();
  const navigate = useNavigate();

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#162275",
        },
      }}
    >
      <ProConfigProvider hashed={false}>
        <div
          style={{
            backgroundColor: token.colorBgContainer,
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <LoginForm
            logo="/HotelIcon.svg"
            title="易宿酒店"
            subTitle="欢迎登录"
            onFinish={async (value) => {
              console.log(value)

              //后续根据接口返回数据判断
              if (value.username==='manager') {
                navigate("/manager?path=/all");
              }
              else if(value.username==='merchant'){
                navigate("/merchant?path=/welcome");
              }
              // else if(value.username==='user')
              // {
              //   navigate("/users/details/1");
              // }
              else{
                navigate("/users");
              }
            }}
          >
            {/* <ProFormSelect
              name="userlabel"
              label="用户类型"
              request={async () => [
                { label: '管理员', value: 'manager' },
                { label: '商户', value: 'merchant' },
              ]}
              fieldProps={{
                placeholder: "用户类型",
              }}
              rules={[{ required: true, message: '用户类型' }]}
            /> */}
            
            <ProFormText
              name="username"
              fieldProps={{
                size: "large",
                prefix: <UserOutlined className="prefixIcon" />,
                placeholder: "用户名",
              }}
              rules={[
                {
                  required: true,
                  message: "请输入用户名!",
                },
              ]}
            />
            <ProFormText.Password
              name="password"
              fieldProps={{
                size: "large",
                prefix: <LockOutlined className="prefixIcon" />,
                placeholder: "密码",
                strengthText: "密码应包含数字、字母和特殊字符，且长度至少为8个字符",
                statusRender: (value) => {
                  const text = value || "";
                  const hasLetter = /[A-Za-z]/.test(text);
                  const hasNumber = /\d/.test(text);
                  const hasSymbol = /[^A-Za-z0-9]/.test(text);
                  const longEnough = text.length >= 8;
                  const categories = [hasLetter, hasNumber, hasSymbol].filter(Boolean)
                    .length;
                  //长度>=8且包含3种类型字符为强，长度>=8且包含2种类型字符为中，其余为弱
                  if (!text) {
                    return <div style={{ color: token.colorError }}>强度：弱</div>;
                  }
                  if (longEnough && categories === 3) {
                    return <div style={{ color: token.colorSuccess }}>强度：强</div>;
                  }
                  if (longEnough && categories >= 2) {
                    return <div style={{ color: token.colorWarning }}>强度：中</div>;
                  }
                  return <div style={{ color: token.colorError }}>强度：弱</div>;
                },
              }}
              rules={[
                {
                  required: true,
                  message: "请输入密码！",
                },
              ]}
            />
            <div
              style={{
                marginBlockEnd: 24,
              }}
            >


              <ProFormCheckbox style={{ float: "left" }} name="autoLogin">
                自动登录
              </ProFormCheckbox>
              {/* 使用路由 Link 跳转注册和忘记密码页 */}
              <Link to="/register" style={{ float: "left", color: "#162275" }}>
                没有账号？去注册
              </Link>
              <Link to="/forgot" style={{ float: "right", color: "#162275" }}>
                忘记密码
              </Link>
            </div>
          </LoginForm>
        </div>
      </ProConfigProvider>
    </ConfigProvider>
  );
}
