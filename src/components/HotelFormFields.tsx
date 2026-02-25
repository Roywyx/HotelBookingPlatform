//渲染酒店表单字段的组件，包含酒店基本信息、房型与价格、标签选择以及图片上传功能。
//支持编辑和查看模式。根据 editable 属性控制字段是否可编辑，并使用 messageApi 提供用户反馈。
import React from 'react';
import { CloseOutlined, InboxOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  Row,
  Select,
  Tag,
  Upload,
} from 'antd';
import type { FormInstance, SelectProps, UploadProps } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';

type HotelFormFieldsProps = {
  form: FormInstance;
  editable?: boolean;
  messageApi?: MessageInstance;
  showUpload?: boolean;
};

const HOTEL_TAG_OPTIONS = [
  { value: '近地铁', label: '近地铁', color: 'gold' },
  { value: '含早餐', label: '含早餐', color: 'yellow' },
  { value: '免费停车', label: '免费停车', color: 'green' },
  { value: '有洗衣房', label: '有洗衣房', color: 'cyan' },
  { value: '商务出行', label: '商务出行', color: 'blue' },
];

const tagRender: SelectProps['tagRender'] = (props) => {
  const { label, value, closable, onClose } = props;
  const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };
  const option = HOTEL_TAG_OPTIONS.find(
    (item) => item.value === (typeof value === 'string' ? value : String(value)),
  );
  const color = option?.color;
  return (
    <Tag
      color={color}
      onMouseDown={onPreventMouseDown}
      closable={closable}
      onClose={onClose}
      style={{ marginInlineEnd: 4 }}
    >
      {label}
    </Tag>
  );
};

const HotelFormFields: React.FC<HotelFormFieldsProps> = ({
  form,
  editable = true,
  messageApi,
  showUpload = true,
}) => {
  const uploadProps: UploadProps = {
    name: 'img',
    multiple: true,
    listType: 'picture',
    disabled: !editable,
    customRequest: editable
      ? ({ file, onSuccess, onError }) => {
          try {
            const url = URL.createObjectURL(file as File);
            setTimeout(() => {
              onSuccess?.({ url });
            }, 300);
          } catch (error) {
            onError?.(error as Error);
          }
        }
      : undefined,
    beforeUpload: editable
      ? () => {
          const currentList = form.getFieldValue('img') ?? [];
          if (Array.isArray(currentList) && currentList.length >= 3) {
            messageApi?.open({
              type: 'error',
              content: '最多只能上传 3 张图片',
            });
            return Upload.LIST_IGNORE;
          }
          return true;
        }
      : undefined,
    onChange: editable
      ? (info) => {
          const { status } = info.file;
          if (status === 'done') {
            messageApi?.open({
              type: 'success',
              content: `${info.file.name} 上传成功`,
            });
          } else if (status === 'error') {
            messageApi?.open({
              type: 'error',
              content: `${info.file.name} 上传失败`,
            });
          }
        }
      : undefined,
  };

  return (
    <>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="name"
            label="酒店名称（中文）"
            rules={editable ? [{ required: true, message: '请输入酒店名称' }] : []}
          >
            <Input placeholder="请输入酒店名称" readOnly={!editable} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="name_en"
            label="酒店名称（英文）"
            rules={editable ? [{ required: true, message: '请输入酒店名称（英文）' }] : []}
          >
            <Input placeholder="请输入酒店名称（英文）" readOnly={!editable} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="address"
            label="地址"
            rules={editable ? [{ required: true, message: '请输入地址' }] : []}
          >
            <Input placeholder="请输入地址" readOnly={!editable} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="star"
            label="星级"
            rules={editable ? [{ required: true, message: '请选择星级' }] : []}
          >
            <Select
              placeholder="请选择星级"
              options={[
                { label: '1星', value: 1 },
                { label: '2星', value: 2 },
                { label: '3星', value: 3 },
                { label: '4星', value: 4 },
                { label: '5星', value: 5 },
                { label: '6星', value: 6 },
                { label: '7星', value: 7 },
              ]}
              disabled={!editable}
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="time"
            label="开业时间"
            rules={editable ? [{ required: true, message: '请输入开业时间' }] : []}
          >
            <Input placeholder="请输入开业时间" readOnly={!editable} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="tags" label="酒店标签">
            <Select
              mode="tags"
              placeholder="选择或输入标签"
              options={HOTEL_TAG_OPTIONS}
              tagRender={tagRender}
              style={{ width: '100%' }}
              disabled={!editable}
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="introduce"
            label="简介"
            rules={editable ? [{ message: '请输入简介' }] : []}
          >
            <Input.TextArea rows={4} readOnly={!editable} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item label="房型与价格">
            <Form.List
              name="room_types"
              rules={
                editable
                  ? [
                      {
                        validator: async (_, value) => {
                          if (Array.isArray(value) && value.length > 0) {
                            return;
                          }
                          messageApi?.open({
                            type: 'error',
                            content: '请至少添加一组房型与价格',
                          });
                          throw new Error('请至少添加一组房型与价格');
                        },
                      },
                    ]
                  : []
              }
            >
              {(fields, { add, remove }) => (
                <div style={{ display: 'flex', flexDirection: 'column', rowGap: 12 }}>
                  {fields.map((field) => (
                    <Card
                      size="small"
                      title={`房型 ${field.name + 1}`}
                      key={field.key}
                      extra={
                        editable ? (
                          <CloseOutlined
                            onClick={() => {
                              remove(field.name);
                            }}
                          />
                        ) : null
                      }
                    >
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            name={[field.name, 'type']}
                            rules={editable ? [{ required: true, message: '请输入房型' }] : []}
                            style={{ marginBottom: 0 }}
                          >
                            <Input placeholder="房型" readOnly={!editable} />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            name={[field.name, 'price']}
                            rules={editable ? [{ required: true, message: '请输入价格' }] : []}
                            style={{ marginBottom: 0 }}
                          >
                            <Input placeholder="价格" readOnly={!editable} />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            name={[field.name, 'total']}
                            rules={editable ? [{ required: true, message: '请输入房间总数' }] : []}
                            style={{ marginBottom: 0 }}
                          >
                            <Input placeholder="房间总数" readOnly={!editable} />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  ))}
                  {editable ? (
                    <Button color="default" variant="filled" onClick={() => add()} block>
                      + 添加房型
                    </Button>
                  ) : null}
                </div>
              )}
            </Form.List>
          </Form.Item>
        </Col>
      </Row>
      {showUpload ? (
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="img"
              label="酒店图片"
              rules={editable ? [{ required: true, message: '请上传酒店图片' }] : []}
              valuePropName="fileList"
              getValueFromEvent={(e) => e?.fileList ?? []}
            >
              <Upload.Dragger {...uploadProps}>
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">上传图片</p>
                <p className="ant-upload-hint">
                  最多只能上传 3 张图片，支持单次上传多张。
                </p>
              </Upload.Dragger>
            </Form.Item>
          </Col>
        </Row>
      ) : null}
    </>
  );
};

export default HotelFormFields;
