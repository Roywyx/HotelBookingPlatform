import React from "react";
import { LockOutlined, UserOutlined, MailOutlined, MobileOutlined, UserSwitchOutlined } from "@ant-design/icons";
import {
  ProForm,
  ProConfigProvider,
  ProFormText,
  ProFormCaptcha,
  ProFormCheckbox,
  ProFormSelect
} from "@ant-design/pro-components";
import { ConfigProvider, theme, message, Form } from "antd";

export default function Register() {
  const { token } = theme.useToken();
  const [form] = Form.useForm();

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
          <div style={{ width: 420 }}>
            <ProForm
              form={form}
              onFinish={async (values) => {
                // 注册接口补充
                console.log("注册信息：", values);
                message.success("注册成功");
                return true;
              }}
              onFinishFailed={() => {
                // 当校验失败时弹出提示
                message.error("表单验证未通过，请检查输入项并修改后重试");
              }}
              submitter={{
                searchConfig: {
                  submitText: "注册",
                },
                render: (props, dom) => (
                  <div>
                    {dom}
                    <div style={{ marginTop: 12, textAlign: "center" }}>
                      已有账号？<a href="/login" style={{ color: "#162275" }}>去登录</a>
                    </div>
                  </div>
                ),
              }}
            >
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <img src="/HotelIcon.svg" alt="logo" style={{ height: 56 }} />
                <h2 style={{ marginTop: 8 }}>易宿酒店 - 注册</h2>
              </div>
              <ProFormSelect
                name="role"
                label="请选择注册角色"
                request={async () => [
                  { label: '商户', value: 'shopper' },
                  { label: '管理员', value: 'manager' },
                ]}
                placeholder="请选择注册角色"
                rules={[{ required: true, message: '请选择您的角色!' }]}
                fieldProps={{ size: "large", prefix: <UserSwitchOutlined className="prefixIcon" /> }}
              />
              <ProFormText
                name="username"
                fieldProps={{ size: "large", prefix: <UserOutlined className="prefixIcon" /> }}
                placeholder="用户名"
                rules={[{ required: true, message: "请输入用户名！" }]}
              />

              <ProFormText.Password
                name="password"
                fieldProps={{
                  size: "large",
                  prefix: <LockOutlined className="prefixIcon" />,
                  strengthText: "密码应包含数字、字母和特殊字符，且长度至少为8个字符",
                  // 密码强度展示
                  statusRender: (value) => {
                    const text = value || "";
                    const hasLetter = /[A-Za-z]/.test(text);
                    const hasNumber = /\d/.test(text);
                    const hasSymbol = /[^A-Za-z0-9]/.test(text);
                    const longEnough = text.length >= 8;
                    const categories = [hasLetter, hasNumber, hasSymbol].filter(Boolean).length;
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
                  }
                }}
                placeholder="密码"
                rules={[
                  { required: true, message: "请输入密码！" },
                  { min: 8, message: "密码长度至少为8位" },
                ]}
                validateFirst

              />

              <ProFormText.Password
                name="confirm"
                fieldProps={{ size: "large", prefix: <LockOutlined className="prefixIcon" /> }}
                placeholder="确认密码"
                rules={[
                  { required: true, message: "请确认密码！" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue("password") === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error("两次输入的密码不一致"));
                    },
                  }),
                ]}
              />

              <ProFormText
                name="email"
                fieldProps={{ size: "large", prefix: <MailOutlined className="prefixIcon" /> }}
                placeholder="邮箱"
                rules={[
                  { required: true, message: "请输入邮箱！" },

                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();
                      // 简单邮箱校验
                      const isValid = /^\S+@\S+\.\S+$/.test(value);
                      return isValid ? Promise.resolve() : Promise.reject(new Error("请输入有效的邮箱地址"));
                    },
                  },
                ]}
              />

              <ProFormText
                name="phone"
                fieldProps={{ size: "large", prefix: <MobileOutlined className="prefixIcon" /> }}
                placeholder="手机号"
                rules={[
                  { required: true, message: "请输入手机号！" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();
                      const isValid = /^1\d{10}$/.test(value);
                      return isValid ? Promise.resolve() : Promise.reject(new Error("请输入有效的手机号"));
                    },
                  },
                ]}
              />

              <ProFormCaptcha
                fieldProps={{ size: "large" }}
                captchaProps={{ size: "large" }}
                placeholder="请输入手机验证码"
                name="captcha"
                rules={[{ required: true, message: "请输入验证码！" }]}
                phoneName="phone"
                onGetCaptcha={async (phone?: string): Promise<string | void> => {
                  const phoneValue = phone || form.getFieldValue("phone");
                  if (!phoneValue) {
                    message.error("请先填写手机号再获取验证码");
                    return;
                  }
                  // 模拟发送验证码
                  await new Promise((res) => setTimeout(res, 1000));
                  message.success("验证码已发送");
                  return "ok";
                }}
              />

              <div style={{ marginBlockEnd: 24 }}>
                <ProFormCheckbox
                  name="agreement"
                  rules={[{ validator: (_, value) => (value ? Promise.resolve() : Promise.reject(new Error("请先同意用户协议"))) }]}
                >
                  我已阅读并同意 <a>用户协议</a>
                </ProFormCheckbox>
              </div>
            </ProForm>
          </div>
        </div>
      </ProConfigProvider>
    </ConfigProvider>
  );
}
