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
                submitButtonProps: {
                  size: "large",
                  variant: "solid",
                  color: "primary",
                  style: { width: 420, height: 40 },
                },
                render: (props, dom) => (
                  <div>
                    {/*删除重置按钮，仅保留注册按钮 */}
                    {dom[1]} 
                    <div style={{ marginTop: 12, textAlign: "center" }}>
                      已有账号？<a href="/login" style={{ color: "#162275" }}>去登录</a>
                    </div>
                  </div>
                ),
              }}
            >
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <img src="/HotelIcon.svg" alt="logo" style={{ height: 56 }} />
                <h2 style={{ marginTop: 8 }}>易宿酒店 - 注册页面</h2>
              </div>
              <ProFormSelect
                name="role"
                label="注册角色"
                request={async () => [
                  { label: '商户', value: 'shopper' },
                  { label: '管理员', value: 'manager' },
                ]}
                rules={[{ required: true, message: '请选择您的角色!' }]}
                fieldProps={{ size: "large", prefix: <UserSwitchOutlined className="prefixIcon" /> }}
              />

              <ProFormText
                name="phone"
                fieldProps={{ size: "large", prefix: <MobileOutlined className="prefixIcon" /> }}
                label="手机号"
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

              <ProFormText
                name="username"
                fieldProps={{ size: "large", prefix: <UserOutlined className="prefixIcon" /> }}
                label="用户名"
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
                label="密码"
                rules={[
                  { required: true, message: "请输入密码！" },
                  { min: 8, message: "密码长度至少为8位" },
                ]}
                validateFirst
              />

              <ProFormText.Password
                name="confirm"
                fieldProps={{ size: "large", prefix: <LockOutlined className="prefixIcon" /> }}
                label="确认密码"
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

              <ProFormCaptcha
                fieldProps={{ size: "large" }}
                captchaProps={{ size: "large", color: "default", variant: "filled"}}
                label="验证码"
                name="captcha"
                rules={[{ required: true, message: "请输入验证码！" }]}
                phoneName="phone"
                onGetCaptcha={async (phone: string): Promise<void> => {
                  const phoneValue = phone || form.getFieldValue("phone");
                  if (!phoneValue) {
                    message.error("请先填写手机号再获取验证码");
                    return;
                  }
                  // 模拟发送验证码
                  await new Promise((res) => setTimeout(res, 1000));
                  message.success("验证码已发送");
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
