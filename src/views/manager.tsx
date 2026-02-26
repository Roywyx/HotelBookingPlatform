import {
  LogoutOutlined,
  SearchOutlined,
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
  Drawer,
  Form,
  Row,
  Col,
  Space,
  Card,
  Modal,
} from 'antd';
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

const filterHotelList = (list: HotelItem[], pageid: string) => {
  if (pageid === 'all') {
    return list;
  }
  if (pageid === 'pending') {
    return list.filter((hotel) => hotel.state === '0');
  }
  if (pageid === 'published') {
    return list.filter((hotel) => hotel.state === '1');
  }
  if (pageid === 'rejected') {
    return list.filter((hotel) => hotel.state === '2');
  }
  return [];
};

type ListProps = {
  pageid: 'all' | 'pending' | 'published' | 'rejected';
  defaultList: HotelItem[];
  setDefaultList: React.Dispatch<React.SetStateAction<HotelItem[]>>;
};

type ListWrapperProps = {
  defaultList: HotelItem[];
  setDefaultList: React.Dispatch<React.SetStateAction<HotelItem[]>>;
};

const List: React.FC<ListProps> = ({ pageid, defaultList, setDefaultList }) => {
  const [hotelList, setHotelList] = useState<HotelItem[]>(() =>
    filterHotelList(defaultList, pageid),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState('新建酒店');
  const [editingHotel, setHotelDetail] = useState<HotelItem | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [form] = Form.useForm();
  const state = Form.useWatch('state', form);
  const supabase = getSupabaseClient();

  const updateHotelStatus = async (
    values: HotelItem,
    nextState: '0' | '1' | '2',
    rejectIns?: string,
  ) => {
    if (!supabase) {
      console.error('Supabase client not available.');
      return null;
    }
    const payload = {
      state: nextState,
      reject_ins: rejectIns ?? '',
    };
    if (typeof values.id === 'number') {
      const { data, error } = await supabase
        .from('hotels')
        .update(payload)
        .eq('id', values.id)
        .select('*')
        .single();
      if (error) {
        console.error('Supabase update failed:', error.message);
        return null;
      }
      if (!data) {
        console.error('Supabase update failed: no matching record.');
        return null;
      }
      return data as HotelItem;
    }
    const { data, error } = await supabase
      .from('hotels')
      .update(payload)
      .eq('hotel_id', values.hotel_id)
      .select('*')
      .single();
    if (error) {
      console.error('Supabase update failed:', error.message);
      return null;
    }
    if (!data) {
      console.error('Supabase update failed: no matching record.');
      return null;
    }
    return data as HotelItem;
  };

  useEffect(() => {
    if (!drawerOpen) return;
    if (editingHotel) {
      form.setFieldsValue(editingHotel);
    } else {
      form.resetFields();
    }
  }, [drawerOpen, editingHotel, form]);


  const showHotelDrawer = (hotel: HotelItem) => {
    setDrawerTitle('酒店信息');
    // console.log('hotellist', hotelList);
    setHotelDetail(hotel);
    setDrawerOpen(true);
  };

  const handlePublish = async () => {
    try {
      const values = await form.validateFields(['id', 'hotel_id', 'state']);
      const updated = await updateHotelStatus(values, '1', '');
      if (!updated) return;
      const updatedList = defaultList.map((hotel) =>
        hotel.hotel_id === updated.hotel_id ? { ...hotel, ...updated } : hotel,
      );
      setDefaultList(updatedList);
      setHotelList(filterHotelList(updatedList, pageid));
      handleDrawerClose();
    } catch (error) {
      console.error('Publish failed:', error);
    }
  };

  const handleReject = async () => {
    try {
      const values = await form.validateFields(['id', 'hotel_id', 'state', 'reject_ins']);
      const updated = await updateHotelStatus(values, '2', values.reject_ins);
      if (!updated) return;
      const updatedList = defaultList.map((hotel) =>
        hotel.hotel_id === updated.hotel_id ? { ...hotel, ...updated } : hotel,
      );
      setDefaultList(updatedList);
      setHotelList(filterHotelList(updatedList, pageid));
      setRejectOpen(false);
      handleDrawerClose();
    } catch (error) {
      console.error('Reject failed:', error);
    }
  };
  const handleDown = async () => {
    try {
      const values = await form.validateFields(['id', 'hotel_id', 'state']);
      const updated = await updateHotelStatus(values, '0', '');
      if (!updated) return;
      const updatedList = defaultList.map((hotel) =>
        hotel.hotel_id === updated.hotel_id
          ? { ...hotel, ...updated, state: '0', reject_ins: '' }
          : hotel,
      );
      setDefaultList(updatedList);
      setHotelList(filterHotelList(updatedList, pageid));
      handleDrawerClose();
    } catch (error) {
      console.error('Down failed:', error);
    }
  };
  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  useEffect(() => {
    setHotelList(filterHotelList(defaultList, pageid));
  }, [defaultList, pageid]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('hotel_list', JSON.stringify(defaultList));
  }, [defaultList]);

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
          <Form.Item name="id" style={{ display: 'none' }}>
            <Input readOnly />
          </Form.Item>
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
const AllList: React.FC<ListWrapperProps> = ({ defaultList, setDefaultList }) => {
  return <List pageid="all" defaultList={defaultList} setDefaultList={setDefaultList} />;
};
const PublishedList: React.FC<ListWrapperProps> = ({ defaultList, setDefaultList }) => {
  return (
    <List pageid="published" defaultList={defaultList} setDefaultList={setDefaultList} />
  );
};
const PendingList: React.FC<ListWrapperProps> = ({ defaultList, setDefaultList }) => {
  return <List pageid="pending" defaultList={defaultList} setDefaultList={setDefaultList} />;
};

const RejectedList: React.FC<ListWrapperProps> = ({ defaultList, setDefaultList }) => {
  return (
    <List pageid="rejected" defaultList={defaultList} setDefaultList={setDefaultList} />
  );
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
  const [defaultList, setDefaultList] = useState<HotelItem[]>([]);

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
          console.error('Supabase fetch failed:', error.message);
          return;
        }
        if (Array.isArray(data)) {
          setDefaultList(data as HotelItem[]);
        }
      } catch (error: unknown) {
        if (!active) return;
        console.error('Supabase fetch error:', error);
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
                return (
                  <AllList defaultList={defaultList} setDefaultList={setDefaultList} />
                );
              }
              if (pathname.startsWith('/published')) {
                return (
                  <PublishedList defaultList={defaultList} setDefaultList={setDefaultList} />
                );
              }
              if (pathname.startsWith('/pending')) {
                return (
                  <PendingList defaultList={defaultList} setDefaultList={setDefaultList} />
                );
              }
              if (pathname.startsWith('/rejected')) {
                return (
                  <RejectedList defaultList={defaultList} setDefaultList={setDefaultList} />
                );
              }
            })()}
          </ProLayout>
        </ConfigProvider>
      </ProConfigProvider>
    </div>
  );
};

