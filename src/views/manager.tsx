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
    path: '/all',
    name: '全部',
    icon: <SmileFilled />,
    component: './AllList',
  },
  {
    path: '/pending',
    name: '待审核',
    icon: <SmileFilled />,
    component: './PendingList',
  },
  {
    name: '已发布',
    icon: <TabletFilled />,
    path: '/published',
    component: './PublishedList',
  },
  {
    name: '已驳回',
    icon: <TabletFilled />,
    path: '/rejected',
    component: './RejectedList',
  },
];

let defaultList = HotelDetails as HotelItem[];
const List: React.FC = (pageid) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);
  const firstCardRef = useRef<HTMLDivElement | null>(null);
  const listAreaRef = useRef<HTMLDivElement | null>(null);
  const [cardHeight, setCardHeight] = useState(160);
  const [availableHeight, setAvailableHeight] = useState<number | null>(null);
  const [hotelList, setHotelList] = useState<HotelItem[]>(() => {
    if (pageid === 'all') {
      return defaultList;
    }
    else if (pageid === 'pending') {
      return defaultList.filter(hotel => hotel.state === '0');
    } else if (pageid === 'published') {
      return defaultList.filter(hotel => hotel.state === '1');
    } else if (pageid === 'rejected') {
      return defaultList.filter(hotel => hotel.state === '2');
    }
    else {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState('新建酒店');
  const [editingHotel, setHotelDetail] = useState<HotelItem | null>(null);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const state = Form.useWatch('state', form);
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
      const nextSize = Math.max(1, remainder >= perCard ? full + 1 : full);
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


  const showHotelDrawer = (hotel: HotelItem) => {
    setDrawerMode('edit');
    setDrawerTitle('酒店信息');
    // console.log('hotellist', hotelList);
    setHotelDetail(hotel);
    setDrawerOpen(true);
  };

  const handlePublish = async () => {
    const values = await form.validateFields();
    //后续根据接口返回数据更新酒店状态
    // console.log('hotelList:', hotelList);
    const updatedList = defaultList.map(hotel => {
      if (hotel.hotel_id === values.hotel_id) {
        return { ...hotel, state: '1', reject_ins: '' };
      }
      return hotel;
    });
    console.log('Before setHotelList, defaultList:', defaultList);

    // console.log(defaultList===updatedList)
    setHotelList(updatedList.filter(hotel => hotel.state === (pageid === 'all' ? hotel.state : pageid === 'pending' ? '0' : pageid === 'published' ? '1' : pageid === 'rejected' ? '2' : hotel.state)));

    defaultList = [...updatedList];
    console.log('After setHotelList, defaultList:', defaultList);

    handleDrawerClose();
    // location.pathname = location.pathname; // 刷新当前页面以更新列表显示
  };

  const handleReject = async () => {

    const values = await form.validateFields();
    //后续根据接口返回数据更新酒店状态
    // console.log('hotelList:', hotelList);
    const updatedList = defaultList.map(hotel => {
      if (hotel.hotel_id === values.hotel_id) {
        return { ...hotel, state: '2', reject_ins: values.reject_ins };
      }
      return hotel;
    });
    console.log('Before setHotelList, defaultList:', defaultList);

    // console.log(defaultList===updatedList)
    setHotelList(updatedList.filter(hotel => hotel.state === (pageid === 'all' ? hotel.state : pageid === 'pending' ? '0' : pageid === 'published' ? '1' : pageid === 'rejected' ? '2' : hotel.state)));

    defaultList = [...updatedList];
    console.log('After setHotelList, defaultList:', defaultList);
    setRejectOpen(false);
    handleDrawerClose();
  };
  const handleDown = async () => {
    const values = await form.validateFields();
    //后续根据接口返回数据更新酒店状态
    // console.log('hotelList:', hotelList);
    const updatedList = defaultList.map(hotel => {
      if (hotel.hotel_id === values.hotel_id) {
        return { ...hotel, state: '0', reject_ins: '' };
      }
      return hotel;
    });
    console.log('Before setHotelList, defaultList:', defaultList);

    // console.log(defaultList===updatedList)
    setHotelList(updatedList.filter(hotel => hotel.state === (pageid === 'all' ? hotel.state : pageid === 'pending' ? '0' : pageid === 'published' ? '1' : pageid === 'rejected' ? '2' : hotel.state)));

    defaultList = [...updatedList];
    console.log('After setHotelList, defaultList:', defaultList);

    handleDrawerClose();
    // location.pathname = location.pathname; // 刷新当前页面以更新列表显示
  };
  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('hotel_list', JSON.stringify(hotelList));
  }, [hotelList]);

  // 二次确认删除对话框设置
  const showModal = () => {
    setRejectOpen(true);
  };
  const handleCancel = () => {
    setRejectOpen(false);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 112px)', paddingBottom: 52 }}>
      {/* <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button onClick={() => console.log(pageid)}>查看当前页码</button>
      </div> */}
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
              >
                <Input style={{ pointerEvents: 'none' }} placeholder="请输入酒店名称" readOnly />
              </Form.Item>
            </Col>
            <Col span={12} style={{ display: 'none' }} >
              <Form.Item
                name="hotel_id"
                label="酒店ID"
              >
                <Input style={{ pointerEvents: 'none' }} placeholder="请输入酒店ID" readOnly />
              </Form.Item>
              <Form.Item
                name="state"
                label="酒店状态"
              >
                <Input style={{ pointerEvents: 'none' }} placeholder="请输入酒店状态" readOnly />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="address"
                label="地址"
              >
                <Input style={{ pointerEvents: 'none' }} placeholder="请输入地址" readOnly />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label="价格区间"
              >
                <Input style={{ pointerEvents: 'none' }} placeholder="请输入价格区间" readOnly />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="star"
                label="星级"
              >
                <Select
                  placeholder=""
                  options={[
                    { label: '⭐', value: 1 },
                    { label: '⭐⭐', value: 2 },
                    { label: '⭐⭐⭐', value: 3 },
                    { label: '⭐⭐⭐⭐', value: 4 },
                    { label: '⭐⭐⭐⭐⭐', value: 5 },
                    { label: '⭐⭐⭐⭐⭐⭐', value: 6 },
                    { label: '7星', value: 7 },
                  ]}
                  open={false}
                  style={{ pointerEvents: 'none' }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="time"
                label="开业时间"
              >
                <Input placeholder="" readOnly style={{ pointerEvents: 'none', userSelect: 'none' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="introduce"
                label="简介"
              >
                <Input.TextArea rows={4} readOnly style={{ pointerEvents: 'none', userSelect: 'none' }} />
              </Form.Item>
              <Form.Item
                name="reject_ins"
                label="驳回原因"
                style={{ display: state === '2' ? 'block' : 'none' }}
              >
                <Input.TextArea rows={4} readOnly style={{ pointerEvents: 'none', userSelect: 'none', color: 'red' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row justify="center">
            <Space size="large">
              <Button onClick={handlePublish} color="green" variant="solid" style={{ display: state === '0' ? 'block' : 'none' }}>
                审核通过
              </Button>

              <Button onClick={showModal} color="danger" variant="solid" style={{ display: state === '0' ? 'block' : 'none' }}>
                驳回
              </Button>
              <Button onClick={handleDown} color="danger" variant="solid" style={{ display: state === '1' ? 'block' : 'none' }}>
                下架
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
                  title={`${hotel.name} ${hotel.state === '0' ? '（待审核）' : hotel.state === '1' ? '（已发布）' : '（已驳回）'}`}
                  variant="borderless"
                  extra={
                    <Space size="large">
                      <Button
                        type="text"
                        style={{ color: '#162275', padding: 10 }}
                        onClick={() => {
                          showHotelDrawer(hotel);
                        }}
                      >
                        查看酒店信息
                      </Button>
                    </Space>
                  }
                >
                  <div>{hotel.address}</div>
                  <div style={{ color: '#ff4d4f' }} >{hotel.reject_ins ? `驳回原因: ${hotel.reject_ins}` : ''}</div>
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
        <Modal
          title="确认驳回"
          open={rejectOpen}
          onOk={handleReject}
          onCancel={handleCancel}
          okType="danger"
        >
          <p>确认驳回该酒店信息吗？此操作不可撤销。</p>
          <Form form={form} layout="vertical">
            <Form.Item name="reject_ins" rules={[{ required: true, message: '请输入驳回理由' }]}>
              <Input type="text" placeholder='请输入驳回理由' name="reject_ins" />
            </Form.Item>
          </Form>

        </Modal>
      </div>
    </div>
  );
};
const AllList = () => {
  return List('all');
};
const PublishedList = () => {
  return List('published');
};
const PendingList = () => {
  return List('pending');
};

const RejectedList = () => {
  return List('rejected');
};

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


export default function Manager() {
  //如果没有localStorage的本地缓存，则使用json的初始数据。
  //待连上后端接口后，根据接口返回数据更新HotelData的值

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
              title: <span style={{ color: primaryColor }}>管理员</span>,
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
              setPathname('/all');
            }}

            menuItemRender={(item, dom) => (
              <div
                onClick={() => {
                  setPathname(item.path || '/all');
                }}
              >
                {dom}
              </div>
            )}
          >
            {(() => {
              if (pathname.startsWith('/all')) {
                return <AllList />;
              }
              if (pathname.startsWith('/published')) {
                return <PublishedList />;
              }
              if (pathname.startsWith('/pending')) {
                return <PendingList />;
              }
              if (pathname.startsWith('/rejected')) {
                return <RejectedList />;
              }
            })()}
          </ProLayout>
        </ConfigProvider>
      </ProConfigProvider>
    </div>
  );
};

