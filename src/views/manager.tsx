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
  Dropdown,
  Input,
  theme,
  Empty,
  Drawer,
  Form,
  Row,
  Col,
  Space,
  Modal,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HotelDetails from '../data/hotelDetails.json';
import HotelFormFields from '../components/HotelFormFields';
import HotelInfoCard from '../components/HotelInfoCard';
import AutoPagedList from '../components/AutoPagedList';

type HotelItem = {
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

  useEffect(() => {
    if (!drawerOpen) return;
    if (editingHotel) {
      form.setFieldsValue(editingHotel);
    } else {
      form.resetFields();
    }
  }, [drawerOpen, editingHotel, form]);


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
    localStorage.setItem('hotel_list', JSON.stringify(defaultList));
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
          <Form.Item name="hotel_id" style={{ display: 'none' }}>
            <Input readOnly />
          </Form.Item>
          <Form.Item name="state" style={{ display: 'none' }}>
            <Input readOnly />
          </Form.Item>
          <div style={{ pointerEvents: 'none' }}>
            <HotelFormFields form={form} showUpload={false} />
          </div>
          <Form.Item
            name="reject_ins"
            label="驳回原因"
            style={{ display: state === '2' ? 'block' : 'none' }}
          >
            <Input.TextArea
              rows={4}
              readOnly
              style={{ pointerEvents: 'none', userSelect: 'none', color: 'red' }}
            />
          </Form.Item>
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
      <AutoPagedList
        items={hotelList}
        getKey={(hotel) => hotel.hotel_id}
        renderItem={(hotel) => (
          <HotelInfoCard
            hotel={hotel}
            title={`${hotel.name} ${hotel.state === '0' ? '（待审核）' : hotel.state === '1' ? '（已发布）' : '（已驳回）'}`}
            detailLevel="compact"
            showStatus={false}
            actions={[
              {
                key: 'view',
                label: '查看酒店信息',
                onClick: () => {
                  showHotelDrawer(hotel);
                },
              },
            ]}
          />
        )}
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

