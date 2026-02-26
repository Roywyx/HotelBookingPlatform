import {
  LogoutOutlined,
  SearchOutlined,
  PlusCircleOutlined,
  CrownFilled,
  SmileFilled,
  TabletFilled,
  ArrowDownOutlined,
  ArrowUpOutlined,
  LikeOutlined,
} from '@ant-design/icons';
import {
  ProConfigProvider,
  ProLayout,
  ProCard,
  StatisticCard,
} from '@ant-design/pro-components';
import {
  Button,
  Badge,
  Calendar,
  ConfigProvider,
  Dropdown,
  FloatButton,
  Empty,
  Drawer,
  Form,
  Row,
  Col,
  Space,
  Card,
  Modal,
  message, 
  Statistic,
  Typography,
  Flex,
  Skeleton,
} from 'antd';
import type { BadgeProps, CalendarProps,FlexProps } from 'antd';
import type { StatisticProps } from '@ant-design/pro-components';
import type { UploadFile } from 'antd/es/upload/interface';
import type { Dayjs } from 'dayjs';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HotelFormFields from '../components/HotelFormFields';
import HotelInfoCard from '../components/HotelInfoCard';
import AutoPagedList from '../components/AutoPagedList';
import { getSupabaseClient } from '../lib/supabase';

type HotelItem = {
  id?: number;
  hotel_id: number;
  name: string;
  name_en: string;
  img: string[];
  address: string;
  star: number;
  time: string;
  tags?: string[];
  state: string;
  introduce?: string;
  reject_ins?: string;
  room_types?: { type: string; price: string; total: string }[];

  minprice: string;
  score: number;
  collectLen: string;
  commitsLen: number;
  shortintroduce: string;
};
const primaryColor = '#162275';

const buildUploadFileList = (img?: string[]): UploadFile[] => {
  if (!img || img.length === 0) return [];
  return img.map((url, index) => ({
    uid: `-${index + 1}`,
    name: `hotel-image-${index + 1}`,
    status: 'done',
    url,
  }));
};

const getUploadUrls = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item;
        const file = item as UploadFile & { response?: { url?: string } };
        return file.url || file.response?.url || file.thumbUrl || '';
      })
      .filter((url) => Boolean(url));
  }
  if (typeof value === 'string') return [value];
  return [];
};
const defaultProps = {
  route: {
    path: '/',
    routes: [
      {
        path: '/welcome',
        name: '欢迎',
        icon: <SmileFilled />,
        component: './Welcome',
      },
      {
        path: '/admin',
        name: '管理页',
        icon: <CrownFilled />,
        access: 'canAdmin',
        component: './Admin',
      },
      {
        name: '列表页',
        icon: <TabletFilled />,
        path: '/list',
        component: './ListTableList',
      },
    ],
  },
};

// const SearchInput = () => {
//   const { token } = theme.useToken();
//   return (
//     <div
//       key="SearchOutlined"
//       aria-hidden
//       style={{
//         display: 'flex',
//         alignItems: 'center',
//         marginInlineEnd: 24,
//       }}
//       onMouseDown={(e) => {
//         e.stopPropagation();
//         e.preventDefault();
//       }}
//     >
//       <Input
//         style={{
//           borderRadius: 4,
//           marginInlineEnd: 12,
//           backgroundColor: token.colorBgTextHover,
//         }}
//         prefix={
//           <SearchOutlined
//             style={{
//               color: '#162275',
//             }}
//           />
//         }
//         placeholder="搜索方案"
//         variant="borderless"
//       />
//     </div>
//   );
// };

const WelcomeContent: React.FC<{ hotelList: HotelItem[] }> = ({ hotelList }) => {
  const {Title,Paragraph} = Typography;
  const { Divider } = StatisticCard;
  const totalCount = hotelList.length;
  const draftCount = hotelList.filter((hotel) => hotel.state === '0').length;
  const successCount = hotelList.filter((hotel) => hotel.state === '1').length;
  const errorCount = hotelList.filter((hotel) => hotel.state === '2').length;
  return (
    <Flex gap="middle" vertical>
      <Typography>
        <Title>Welcome</Title>
        <Paragraph>欢迎使用易宿酒店管理系统</Paragraph>
      </Typography>
      <StatisticCard.Group style={{ marginBottom: 32 }}>
        <StatisticCard
          statistic={{
            title: '全部',
            value: totalCount,
          }}
        />
        <Divider />
        <StatisticCard
          statistic={{
            title: '审核中',
            value: draftCount,
            status: 'warning',
          }}
        />
        <StatisticCard
          statistic={{
            title: '审核通过',
            value: successCount,
            status: 'success',
          }}
        />
        <StatisticCard
          statistic={{
            title: '不通过',
            value: errorCount,
            status: 'error',
          }}
        />
      </StatisticCard.Group>
      <Card
        variant='outlined'
        style={{ minHeight: 200, display: 'flex' }}
        styles={{ body: { display: 'flex', alignItems: 'center', flex: 1 } }}
      >
        <Row gutter={32} style={{ width: '100%' }} align="middle">
          <Col span={11}>
            {/* 后续将收入改为通过后端数据即时计算，目前为模拟数据 */}
            <Statistic title="当日收入（元）" value={26850} />
          </Col>
          <Col flex="none">
          </Col>
          <Col span={11}>
            <Statistic
              title="客流量变化"
              value={2.5}
              precision={2}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ArrowUpOutlined />}
              suffix="%"
            />
          </Col>
        </Row>
      </Card>

    </Flex>
  );
};

type AdminContentProps = {
  hotelList: HotelItem[];
  setHotelList: React.Dispatch<React.SetStateAction<HotelItem[]>>;
};

const AdminContent: React.FC<AdminContentProps> = ({ hotelList, setHotelList }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState('新建酒店');
  const [editingHotel, setEditingHotel] = useState<HotelItem | null>(null);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [pendingDeleteDbId, setPendingDeleteDbId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const { Statistic } = StatisticCard;
  const supabase = getSupabaseClient();

  const [activeStatus, setActiveStatus] = useState<string>('all');
  const filteredHotels = activeStatus === 'all'
    ? hotelList
    : hotelList.filter((hotel) => hotel.state === activeStatus);

  //该函数用于同步表单数据，如果是编辑模式则填充当前酒店信息，如果是创建模式则重置表单
  const syncDrawerForm = (hotel?: HotelItem | null) => {
    if (hotel) {
      form.setFieldsValue({
        ...hotel,
        img: buildUploadFileList(hotel.img),
      });
      return;
    }
    form.resetFields();
  };


  const handleDrawerSubmit = async (values: Omit<HotelItem, 'hotel_id'>) => {
    const normalizedRoomTypes =
      values.room_types?.map((room) => ({
        type: room.type ?? '',
        price: room.price ?? '',
        total: room.total ?? '',
      })) ?? [];
    const normalizedTags =
      values.tags?.filter((tag): tag is string => typeof tag === 'string' && tag.trim() !== '') ??
      [];
    const nextValues = {
      ...values,
      img: getUploadUrls((values as { img?: unknown }).img),
      room_types: normalizedRoomTypes,
      tags: normalizedTags,
    };
    if (drawerMode === 'edit' && editingHotel) {
      if (!supabase) {
        messageApi.open({ type: 'error', content: 'Supabase 未配置，无法写入。' });
        return;
      }
      const payload = { ...nextValues };
      const updated = editingHotel.id
        ? await supabase
            .from('hotels')
            .update(payload)
            .eq('id', editingHotel.id)
            .select('*')
            .single()
        : await supabase
            .from('hotels')
            .update(payload)
            .eq('hotel_id', editingHotel.hotel_id)
            .select('*')
            .single();
      if (updated.error) {
        messageApi.open({ type: 'error', content: `更新失败: ${updated.error.message}` });
        return;
      }
      if (!updated.data) {
        messageApi.open({ type: 'error', content: '更新失败: 未找到匹配记录。' });
        return;
      }
      setHotelList((prev) =>
        prev.map((hotel) =>
          hotel.hotel_id === updated.data.hotel_id
            ? { ...hotel, ...(updated.data as HotelItem) }
            : hotel,
        ),
      );
      return;
    }
    if (!supabase) {
      messageApi.open({ type: 'error', content: 'Supabase 未配置，无法写入。' });
      return;
    }
    const nextId =
      hotelList.length > 0 ? Math.max(...hotelList.map((hotel) => hotel.hotel_id)) + 1 : 1;
    const insertPayload = {
      hotel_id: nextId,
      ...nextValues,
      state: (nextValues as HotelItem).state ?? '0',
      reject_ins: (nextValues as HotelItem).reject_ins ?? '',
    };
    const inserted = await supabase
      .from('hotels')
      .insert(insertPayload)
      .select('*')
      .single();
    if (inserted.error) {
      messageApi.open({ type: 'error', content: `新增失败: ${inserted.error.message}` });
      return;
    }
    if (!inserted.data) {
      messageApi.open({ type: 'error', content: '新增失败: 未返回数据。' });
      return;
    }
    setHotelList((prev) => [...prev, inserted.data as HotelItem]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 112px)', paddingBottom: 52 }}>
      {contextHolder}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <FloatButton 
          //浮动按钮，点击新建酒店
          icon={<PlusCircleOutlined style={{ display: 'flex',alignItems: 'center'}} />} 
          type="primary"
          style={{
            insetInlineEnd: 24,
            bottom: '20vh',
            width: 45,
            height: 45,
          }}
          tooltip={<div>新建酒店</div>}
          onClick={() => {
            setDrawerMode('create');
            setDrawerTitle('新建酒店');
            setEditingHotel(null);
            syncDrawerForm(null);
            setDrawerOpen(true);
          }}
        />
      </div>
      <Drawer
        title={drawerTitle}
        placement="bottom"
        height={720}
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        styles={{
          body: {
            paddingBottom: 80,
          },
        }}
      >
        <Form form={form} layout="vertical" requiredMark>
          <HotelFormFields form={form} editable messageApi={messageApi} />
          <Row justify="center">
            <Space size="large">
              <Button
                onClick={async () => {
                  const values = await form.validateFields();
                  handleDrawerSubmit(values);
                  setDrawerOpen(false);
                  form.resetFields();
                }}
                type="primary"
              >
                提交
              </Button>
              <Button onClick={() => setDrawerOpen(false)}>取消</Button>
            </Space>
          </Row>
        </Form>
      </Drawer>
      <style>
        {`
          .status-tabs .ant-tabs-nav-wrap,
          .status-tabs .ant-tabs-nav-list {
            width: 100%;
          }
          .status-tabs .ant-tabs-tab {
            flex: 1;
            justify-content: center;
          }
        `}
      </style>
      <ProCard
        className="status-tabs"
        style={{ marginBottom: 16 }}
        tabs={{
          onChange: (key) => {
            setActiveStatus(key);
          },
          items: [
            { key: 'all', title: '全部', value: hotelList.length, total: true },
            {
              key: '0',
              status: 'warning',
              title: '审核中',
              value: hotelList.filter((hotel) => hotel.state === '0').length,
            },
            {
              key: '1',
              status: 'success',
              title: '审核通过',
              value: hotelList.filter((hotel) => hotel.state === '1').length,
            },
            {
              key: '2',
              status: 'error',
              title: '不通过',
              value: hotelList.filter((hotel) => hotel.state === '2').length,
            },

          ].map((item) => ({
            key: item.key,
            style: { width: '100%' },
            label: (
              <Statistic
                layout="vertical"
                title={item.title}
                value={item.value}
                status={item.status as StatisticProps['status']}
                style={{width: 120,}}
              />),
          })),
        }}
      />
      <AutoPagedList
        items={filteredHotels}
        getKey={(hotel) => hotel.hotel_id}
        renderItem={(hotel) => (
          <HotelInfoCard
            hotel={hotel}
            actions={[
              {
                key: 'edit',
                label: '编辑',
                onClick: () => {
                  setDrawerMode('edit');
                  setDrawerTitle('编辑酒店');
                  setEditingHotel(hotel);
                  syncDrawerForm(hotel);
                  setDrawerOpen(true);
                },
              },
              {
                key: 'delete',
                label: '删除',
                onClick: () => {
                  setPendingDeleteId(hotel.hotel_id);
                  setPendingDeleteDbId(hotel.id ?? null);
                  setDeleteOpen(true);
                },
              },
            ]}
          />
        )}
      />
      <Modal
        // 二次确认删除对话框设置
        title="确认删除"
        open={deleteOpen}
        onOk={() => {
          if (pendingDeleteId !== null) {
            if (!supabase) {
              messageApi.open({ type: 'error', content: 'Supabase 未配置，无法删除。' });
              return;
            }
            const deleteById = typeof pendingDeleteDbId === 'number';
            const action = deleteById
              ? supabase.from('hotels').delete().eq('id', pendingDeleteDbId)
              : supabase.from('hotels').delete().eq('hotel_id', pendingDeleteId);
            action.then(({ error }) => {
              if (error) {
                messageApi.open({ type: 'error', content: `删除失败: ${error.message}` });
                return;
              }
              setHotelList((prev) =>
                prev.filter((hotel) => hotel.hotel_id !== pendingDeleteId),
              );
            });
          }
          setDeleteOpen(false);
          setPendingDeleteId(null);
          setPendingDeleteDbId(null);
        }}
        onCancel={() => {
          setDeleteOpen(false);
          setPendingDeleteId(null);
          setPendingDeleteDbId(null);
        }}
      >
        <p>确认删除该酒店信息吗？此操作不可撤销。</p>
      </Modal>
    </div>
  );
};
const ListContent: React.FC<{ hotelList: HotelItem[] }> = ({ hotelList }) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const publishedHotels = hotelList.filter((hotel) => hotel.state === '1');
  const getListData = (value: Dayjs) => {
    let listData: { type: string; content: string }[] = [];
    switch (value.date()) {
      case 8:
        listData = [
          { type: 'warning', content: '库存紧张' },
        ];
        break;
      case 10:
        listData = [
          { type: 'warning', content: '库存紧张' },
        ];
        break;
      case 15:
        listData = [
          { type: 'error', content: '已满房' },
        ];
        break;
      default:
    }
    return listData || [];
  };

  const dateCellRender = (value: Dayjs) => {
    const listData = getListData(value);
    return (
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {listData.map((item) => (
          <li key={item.content}>
            <span
              style={{
                display: 'block',
                width: '100%',
                overflow: 'hidden',
                fontSize: 12,
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
              }}
            >
              <Badge status={item.type as BadgeProps['status']} text={item.content} />
            </span>
          </li>
        ))}
      </ul>
    );
  };

  const cellRender: CalendarProps<Dayjs>['cellRender'] = (current, info) => {
    if (info.type === 'date') {
      return dateCellRender(current);
    }
    return info.originNode;
  };

  return (
    <div style={{ paddingBottom: 52 }}>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {publishedHotels.map((hotel) => (
          <Col span={24} key={hotel.hotel_id}>
            <HotelInfoCard
              hotel={hotel}
              showStatus={false}
              actions={[
                {
                  key: 'toggle',
                  label: '查看详情',
                  onClick: () => {
                    setExpandedId((prev) =>
                      prev === hotel.hotel_id ? null : hotel.hotel_id,
                    );
                  },
                },
              ]}
            />
            {expandedId === hotel.hotel_id ? (
              <div style={{ marginTop: 12 }}>
                <Calendar cellRender={cellRender} />
              </div>
            ) : null}
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default () => {
  const [hotelList, setHotelList] = useState<HotelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const hasHotelData = hotelList.length > 0;

  const [pathname, setPathname] = useState(() => {
    if (typeof window === 'undefined') {
      return '/list/sub-page/sub-sub-page1';
    }
    return localStorage.getItem('merchant_pathname') || '/list/sub-page/sub-sub-page1';
  });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const target = params.get('path');
    if (target) {
      setPathname(target);
      params.delete('path');
      const nextSearch = params.toString();
      navigate(
        `${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`,
        { replace: true },
      );
    }
  }, [location.pathname, location.search, navigate]);
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;
    let active = true;
    const run = async () => {
      try {
        const { data, error } = await client.from('hotels').select('*');
        if (!active) return;
        if (error) {
          return;
        }
        if (Array.isArray(data)) {
          setHotelList(data as HotelItem[]);
        }
        setLoading(false);
      } catch {
        if (!active) return;
        setLoading(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, []);
// 如果路由发生变化，则更新pathname并存储到localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('merchant_pathname', pathname);
  }, [pathname]);

  //页面布局，包含顶部导航栏、侧边菜单、页脚等
  if (typeof document === 'undefined') {
    return <div />;
  }
  return (
    <div
      style={{
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      <ProConfigProvider hashed={false}>
        <ConfigProvider
          getTargetContainer={() => {
            return document.getElementById('test-pro-layout') || document.body;
          }}
        >
          <ProLayout
            layout="top"
            navTheme="light"
            contentWidth="Fluid"
            colorPrimary={primaryColor}
            fixedHeader
            prefixCls="my-prefix"
            logo="/HotelIcon.svg"
            title="易宿酒店"
            {...defaultProps}

            location={{
              pathname,
            }}
            token={{
              header: {
                colorBgMenuItemSelected: 'rgba(0,0,0,0.04)',
                colorBgRightActionsItemHover: 'rgba(255,255,255,0.08)',
              },
            }}
            contentStyle={{
              height: 'calc(100vh - 64px - 40px)',
              // 只有列表页允许滚动，其他页面禁止滚动以保持界面整洁
              overflow: pathname.startsWith('/list') ? 'auto' : 'hidden',
            }}
            avatarProps={{
              src: 'https://gw.alipayobjects.com/zos/antfincdn/efFD%24IOql2/weixintupian_20170331104822.jpg',
              size: 'small',
              title: <span style={{ color: primaryColor }}>商户</span>,
              render: (props, dom) => {
                return (
                  <Dropdown
                    menu={{
                      items: [
                        {
                          key: 'logout',
                          icon: <LogoutOutlined />,
                          label: '退出登录',
                          onClick: () => {
                            window.location.href = '/login';
                          },
                        },
                      ],
                    }}
                  >
                    {dom}
                  </Dropdown>
                );
              },
            }}

            /*//手机端或页面宽度小于1400时，隐藏搜索框
            actionsRender={(props) => {
              if (props.isMobile || !document.body.clientWidth) return [];
              if (props.layout !== 'side' && document.body.clientWidth < 1400) 
                return [
                    <SearchInput />
                ];
              else return undefined;
            }}*/
            //页脚内容
            footerRender={() => (
              <div
                style={{
                  position: 'fixed',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  color: 'rgba(0,0,0,0.45)',
                }}
              >
                <div>@易宿酒店</div>
              </div>
            )}
            //点击左上角logo和标题时，跳转到欢迎页
            onMenuHeaderClick={() => {
              setPathname('/welcome');
            }}

            menuItemRender={(item, dom) => (
              <div
                onClick={() => {
                  setPathname(item.path || '/welcome');
                }}
              >
                {dom}
              </div>
            )}
          >
            {(() => {
              if (loading) {
                return (
                  <div style={{ padding: 24 }}>
                    <Skeleton active paragraph={{ rows: 6 }} />
                  </div>
                );
              }
              if (!hasHotelData) {
                return (
                  <Empty description="暂无数据">
                    <Button
                      type="primary"
                      onClick={() => {
                        setPathname('/admin');
                      }}
                    >
                      新建酒店
                    </Button>
                  </Empty>
                );
              }
              if (pathname.startsWith('/welcome')) {
                return <WelcomeContent hotelList={hotelList} />;
              }
              if (pathname.startsWith('/admin')) {
                return <AdminContent hotelList={hotelList} setHotelList={setHotelList} />;
              }
              if (pathname.startsWith('/list')) {
                return <ListContent hotelList={hotelList} />;
              }
            })()}
          </ProLayout>
        </ConfigProvider>
      </ProConfigProvider>
    </div>
  );
};
