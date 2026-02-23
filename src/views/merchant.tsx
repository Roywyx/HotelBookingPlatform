import {
  LogoutOutlined,
  SearchOutlined,
  PlusCircleOutlined,
  CrownFilled,
  SmileFilled,
  TabletFilled,
} from '@ant-design/icons';
import {
  ProConfigProvider,
  ProLayout,
} from '@ant-design/pro-components';
import {
  Button,
  ConfigProvider,
  Pagination,
  Dropdown,
  Input,
  theme,
  FloatButton,
  Empty,
  Drawer,
  Form,
  Row,
  Col,
  Select,
  Space,
  Card,
  Progress,
  Modal,
} from 'antd';
import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HotelDetails from '../data/hotelDetails.json';

type HotelItem = {
  hotel_id: number;
  name: string;
  img: string;
  address: string;
  star: number;
  time: string;
  price: string;
  state: string;
  introduce?: string;
  reject_ins?: string;
};
const primaryColor = '#162275';

const menuRoutes = [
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
];

const defaultProps = {
  route: {
    path: '/',
    routes: menuRoutes,
  },
};

const SearchInput = () => {
  const { token } = theme.useToken();
  return (
    <div
      key="SearchOutlined"
      aria-hidden
      style={{
        display: 'flex',
        alignItems: 'center',
        marginInlineEnd: 24,
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      <Input
        style={{
          borderRadius: 4,
          marginInlineEnd: 12,
          backgroundColor: token.colorBgTextHover,
        }}
        prefix={
          <SearchOutlined
            style={{
              color: '#162275',
            }}
          />
        }
        placeholder="搜索方案"
        variant="borderless"
      />
    </div>
  );
};

const WelcomeContent = () => {
  return <div>欢迎页内容</div>;
};

const AdminContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);
  const firstCardRef = useRef<HTMLDivElement | null>(null);
  const listAreaRef = useRef<HTMLDivElement | null>(null);
  const [cardHeight, setCardHeight] = useState(160);
  const [availableHeight, setAvailableHeight] = useState<number | null>(null);
  const [hotelList, setHotelList] = useState<HotelItem[]>(() => {
    const defaultList = HotelDetails as HotelItem[];
    if (typeof window === 'undefined') {
      return defaultList;
    }
    const cached = localStorage.getItem('hotel_list');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed as HotelItem[];
        }
      } catch {
        return defaultList;
      }
    }
    return defaultList;
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState('新建酒店');
  const [editingHotel, setEditingHotel] = useState<HotelItem | null>(null);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const pagedHotels = hotelList.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    if (!drawerOpen) return;
    if (editingHotel) {
      form.setFieldsValue(editingHotel);
    } else {
      form.resetFields();
    }
  }, [drawerOpen, editingHotel, form]);

  // 计算每页显示的酒店数量，基于可用高度和单个卡片高度动态调整分页大小，并在窗口大小变化时重新计算
  useEffect(() => {
    const updatePageSize = () => {
      const height =
        availableHeight ?? (window.innerHeight - 64 - 40 - 120);
      const perCard = Math.max(1, Math.ceil(cardHeight));
      const full = Math.floor(height / perCard);
      const remainder = height - full * perCard;
      const nextSize = Math.max(1, remainder >=  perCard ? full + 1 : full);
      setPageSize(nextSize);
      setCurrentPage((prev) => {
        const maxPage = Math.max(1, Math.ceil(hotelList.length / nextSize));
        return Math.min(prev, maxPage);
      });
    };
    updatePageSize();
    window.addEventListener('resize', updatePageSize);
    return () => {
      window.removeEventListener('resize', updatePageSize);
    };
  }, [cardHeight, availableHeight, hotelList.length]);

  //测量第一个卡片的高度和列表区域的可用高度，以动态调整分页大小，并在组件卸载时清理观察器以避免内存泄漏
  useEffect(() => {
    if (!firstCardRef.current) return;
    const observer = new ResizeObserver(() => {
      const rect = firstCardRef.current?.getBoundingClientRect();
      if (rect?.height) {
        setCardHeight(rect.height + 16);
      }
    });
    observer.observe(firstCardRef.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  //测量列表区域的剩余可用高度
  useEffect(() => {
    if (!listAreaRef.current) return;
    const observer = new ResizeObserver(() => {
      const height = listAreaRef.current?.clientHeight;
      if (height) {
        setAvailableHeight(height);
      }
    });
    observer.observe(listAreaRef.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  const showDrawer = () => {
    setDrawerMode('create');
    setDrawerTitle('新建酒店');
    setEditingHotel(null);
    setDrawerOpen(true);
  };

  const showEditDrawer = (hotel: HotelItem) => {
    setDrawerMode('edit');
    setDrawerTitle('编辑酒店');
    setEditingHotel(hotel);
    setDrawerOpen(true);
  };

  const handleDrawerSubmit = (values: Omit<HotelItem, 'hotel_id'>) => {
    if (drawerMode === 'edit' && editingHotel) {
      setHotelList((prev) =>
        prev.map((hotel) =>
          hotel.hotel_id === editingHotel.hotel_id
            ? { ...hotel, ...values, hotel_id: editingHotel.hotel_id }
            : hotel,
        ),
      );
      return;
    }
    setHotelList((prev) => {
      const nextId =
        prev.length > 0 ? Math.max(...prev.map((hotel) => hotel.hotel_id)) + 1 : 1;
      return [
        ...prev,
        {
          hotel_id: nextId,
          ...values,
        },
      ];
    });
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    handleDrawerSubmit(values);
    handleDrawerClose();
    form.resetFields();
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('hotel_list', JSON.stringify(hotelList));
  }, [hotelList]);

  // 二次确认删除对话框设置
  const showModal = (hotelId: number) => {
    setPendingDeleteId(hotelId);
    setDeleteOpen(true);
  };
  const handleDelete = () => {
    if (pendingDeleteId !== null) {
      setHotelList((prev) => prev.filter((hotel) => hotel.hotel_id !== pendingDeleteId));
    }
    setDeleteOpen(false);
    setPendingDeleteId(null);
  };
  const handleCancel = () => {
    setDeleteOpen(false);
    setPendingDeleteId(null);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 112px)', paddingBottom: 52 }}>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <FloatButton 
          icon={<PlusCircleOutlined style={{ display: 'flex',alignItems: 'center'}} />} 
          type="primary"
          style={{
          insetInlineEnd: 24,
          bottom: '20vh',
          width: 45,
          height: 45,
          }}
          tooltip={<div>新建酒店</div>}
          onClick={showDrawer}
        />
      </div>
      <Drawer
        title={drawerTitle}
        placement="bottom"
        height={720}
        onClose={handleDrawerClose}
        open={drawerOpen}
        styles={{
          body: {
            paddingBottom: 80,
          },
        }}
      >
        <Form form={form} layout="vertical" requiredMark>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="酒店名称"
                rules={[{ required: true, message: '请输入酒店名称' }]}
              >
                <Input placeholder="请输入酒店名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="address"
                label="地址"
                rules={[{ required: true, message: '请输入地址' }]}
              >
                <Input placeholder="请输入地址" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label="价格区间"
                rules={[{ required: true, message: '请输入价格区间' }]}
              >
                <Input placeholder="请输入价格区间" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="star"
                label="星级"
                rules={[{ required: true, message: '请选择星级' }]}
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
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="time"
                label="开业时间"
                rules={[{ required: true, message: '请输入开业时间' }]}
              >
                <Input placeholder="请输入开业时间" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="introduce"
                label="简介"
                rules={[{ required: true, message: '请输入简介' }]}
              >
                <Input.TextArea rows={4}/>
              </Form.Item>
            </Col>
          </Row>
          <Row justify="center">
            <Space size="large">
              <Button onClick={handleSubmit} type="primary">
                提交
              </Button>
              <Button onClick={handleDrawerClose}>取消</Button>
            </Space>
          </Row>
        </Form>
      </Drawer>
      <div
        ref={listAreaRef}
        style={{ flex: 1, overflow: 'hidden', paddingBottom: 16 }}
      >
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          {pagedHotels.map((hotel, index) => (
            // 酒店卡片列表展示
            <Col span={24} key={hotel.hotel_id}>
              <div ref={index === 0 ? firstCardRef : undefined}>
                <Card
                  title={hotel.name}
                  variant="borderless"
                  extra={
                    <Space size="large">
                      <Button
                        type="text"
                        style={{ color: '#162275', padding: 10 }}
                        onClick={() => {
                          showEditDrawer(hotel);
                        }}
                      >
                        编辑
                      </Button>
                      <Button
                        type="text"
                        style={{ color: '#162275', padding: 10}}
                        onClick={() => {
                          showModal(hotel.hotel_id);
                        }}
                      >
                        删除
                      </Button>
                    </Space>
                  }
                >
                  <div>{hotel.address}</div>
                  <div>星级：{hotel.star}</div>
                  <div>价格：{hotel.price} 元</div>
                  {(() => {
                    const statusMap: Record<string, { label: string; percent: number; color: string }> = {
                      '0': { label: '未发布', percent: 50, color: '#faad14' },
                      '1': { label: '已发布', percent: 100, color: '#52c41a' },
                      '3': { label: '已驳回', percent: 0, color: '#ff4d4f' },
                    };
                    const { label, percent, color } = statusMap[hotel.state]
                    return (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Progress
                          style={{ flex: 1, margin: 0 }}
                          percent={percent}
                          strokeColor={color}
                        />
                        <span>{label}</span>
                      </div>
                    );
                  })()}
                </Card>
              </div>
            </Col>
          ))}
        </Row>
      </div>
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 40,
          paddingTop: 16,
        }}
      >
          
        <Pagination
          align="center"
          current={currentPage}
          pageSize={pageSize}
          total={hotelList.length}
          onChange={(page) => {
            setCurrentPage(page);
          }}
        />

      </div>
      <Modal
        title="确认删除"
        open={deleteOpen}
        onOk={handleDelete}
        onCancel={handleCancel}
      >
        <p>确认删除该酒店信息吗？此操作不可撤销。</p>
      </Modal>
    </div>
  );  
};
const ListContent = () => {
  return <div>管理页内容</div>;
};

export default () => {
  //如果没有localStorage的本地缓存，则使用json的初始数据。
  //待连上后端接口
  const hasHotelData = (() => {
    if (typeof window === 'undefined') {
      return HotelDetails.length > 0;
    }
    const cached = localStorage.getItem('hotel_list');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed.length > 0;
        }
      } catch {
        return HotelDetails.length > 0;
      }
    }
    return HotelDetails.length > 0;
  })();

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
              overflow: 'hidden',
            }}
            avatarProps={{
              src: 'https://gw.alipayobjects.com/zos/antfincdn/efFD%24IOql2/weixintupian_20170331104822.jpg',
              size: 'small',
              title: <span style={{ color: primaryColor }}>七妮妮</span>,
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

            //手机端或页面宽度小于1400时，隐藏搜索框
            actionsRender={(props) => {
              if (props.isMobile || !document.body.clientWidth) return [];
              if (props.layout !== 'side' && document.body.clientWidth < 1400) 
                return [
                    <SearchInput />
                ];
              else return undefined;
            }}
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
              if (!hasHotelData) {
                return(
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
                return <WelcomeContent />;
              }
              if (pathname.startsWith('/admin')) {
                return <AdminContent />;
              }
              if (pathname.startsWith('/list')) {
                return <ListContent />;
              }
            })()}
          </ProLayout>
        </ConfigProvider>
      </ProConfigProvider>
    </div>
  );
};

