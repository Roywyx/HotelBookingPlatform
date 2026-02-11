//商家和管理员登录页面
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import {
  LoginForm,
  ProConfigProvider,
  ProFormCheckbox,
  ProFormText,
} from "@ant-design/pro-components";
import { ConfigProvider, theme } from "antd";

export default function Login() {
  const { token } = theme.useToken();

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
            onFinish={async () => true}
          >
            <ProFormText
              name="username"
              fieldProps={{
                size: "large",
                prefix: <UserOutlined className="prefixIcon" />,
              }}
              placeholder="用户名"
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
              placeholder="密码"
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
              <ProFormCheckbox noStyle name="autoLogin">
                自动登录
              </ProFormCheckbox>

              {/* 忘记密码跳转页还没写，先放个a标签 */}

              <a
                style={{
                  float: "right",
                  color: "#162275",
                  //token在ConfigProvider外部取得，调用token时只会取到默认值，故token在这里无法使用，暂时写死
                }}
              >
                忘记密码
              </a>
            </div>
          </LoginForm>
        </div>
      </ProConfigProvider>
    </ConfigProvider>
  );
}
