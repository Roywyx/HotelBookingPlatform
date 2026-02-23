import {
  GithubFilled,
  InfoCircleFilled,
  QuestionCircleFilled,
    CrownFilled,
  SmileFilled,LogoutOutlined,
  TabletFilled,SearchOutlined
} from '@ant-design/icons';
import type { ProSettings } from '@ant-design/pro-components';
import { PageContainer, ProCard, ProLayout,ProConfigProvider,} from '@ant-design/pro-components';
import { Segmented, Space, theme,ConfigProvider,Input,Dropdown} from 'antd';
import { useState } from 'react';
const primaryColor = '#162275';
const { token } = theme.useToken();
 const WelcomeContent = () => {
  return <div>欢迎页内容</div>;
};
const AdminContent = () => {
  return <div>管理页内容</div>;
};
const ListContent = () => {
  return <div>列表页内容</div>;
};
 const menuRoutes = [
  {
    path: '/welcome',
    name: '欢迎',
    icon: <SmileFilled />,
    component: <WelcomeContent/>
  },
  {
    path: '/admin',
    name: '管理页',
    icon: <CrownFilled />,
    access: 'canAdmin',
    component: <AdminContent/>
  },
  {
    name: '列表页',
    icon: <TabletFilled />,
    path: '/list',
    component: <ListContent/>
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
  const [layout, setLayout] = useState<ProSettings['layout']>('mix');
  const [navTheme, setNavTheme] = useState<ProSettings['navTheme']>('light');
  const [contentWidth, setContentWidth] = useState<'Fluid' | 'Fixed'>('Fluid');
  const [siderMenuType, setSiderMenuType] = useState<'sub' | 'group'>('group');

  const [pathname, setPathname] = useState('/welcome');

 export default function Manager() {
 
  return(
    <>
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
    </>
  )
 }

// import { Divider, Radio, Space, Table } from "antd";
// import { Segmented, Tabs } from "antd";
// import { Button } from "antd";
// import React, { useState } from "react";
// import { ProLayout } from '@ant-design/pro-components';
// //模拟数据，接口获取
// let HotelDetails = [
//   {
//     hotel_id: 1,
//     name: "如家酒店·neo(北京昌平体育馆店)",
//     img: "https://dimg04.c-ctrip.com/images/200k11000000r1090198F_W_1280_853_R5_Q70.jpg",
//     address: "北京昌平区南环路11号",
//     star: 2,
//     time: "2007",
//     price: "179",
//     state: "0", //未发布
//     introduce:
//       "如家酒店·neo(北京昌平体育馆店)地理位置得天独厚，紧邻八达岭高速出口，交通出行高效便捷。周边绿植繁茂、空气清新，购物场所遍布，更有多处热门景点环绕，无论是出行办事还是休闲观光都十分便利。酒店客房采用简约别致的设计风格，设施齐全且舒适贴心，从优质床品到精致洗漱用品皆精心挑选，全力呈现“干净、温馨”的核心住宿体验。店内配备LG品牌洗衣房，洗衣烘干一步到位，为长期驻留或商旅出行的宾客提供极大便利。无论您是商务短暂停留、长期办公驻留，还是休闲旅游放松身心，都能在此感受到如家般的贴心与惬意，尽享舒适便捷的旅居时光。",
//   },
//   {
//     hotel_id: 2,
//     name: "北京前门桔子水晶酒店",
//     img: "https://dimg04.c-ctrip.com/images/20011e000001g16k1F9AE_W_1280_853_R5_Q70.jpg",
//     address: "北京西城区香厂路41号1幢、2幢",
//     star: 4,
//     time: "2017",
//     price: "820",
//     state: "1", //已发布
//       introduce:
//         "桔子水晶北京前门酒店位于北京市西城区香厂路，酒店毗邻前门步行街、大栅栏、天安门广场、故宫博物馆、天坛公园等著名旅游景点，出行便利。酒店作为知名的“设计师酒店”品牌，酒店由国外著名设计师设计，拥有各类装修精美、设施先进的客房，客房音响系统支持蓝牙，Iphone,Ipad和笔记本，并且可与手机和电视直接连接。全部房间可无线上网，配备43寸液晶电视、电动窗帘、客房红外感应取电、智能灯光控制系统，客房隔音系统由清华声学所设计，为您带来安静舒适的睡眠环境，还您一个悠闲、清净的上佳下榻场所。",
//   },
//   {
//     hotel_id: 3,
//     name: "北京新世界中心同派酒店",
//     img: "https://dimg04.c-ctrip.com/images/0203r120009l1d1cjDAB2_W_1280_853_R5_Q70.jpg",
//     address: "北京东城区崇文门外大街3-18号",
//     star: 4,
//     time: "1999",
//     price: "696",
//     state: "3", //未发布
//     introduce:
//       "如家酒店·neo(北京昌平体育馆店)地理位置得天独厚，紧邻八达岭高速出口，交通出行高效便捷。周边绿植繁茂、空气清新，购物场所遍布，更有多处热门景点环绕，无论是出行办事还是休闲观光都十分便利。酒店客房采用简约别致的设计风格，设施齐全且舒适贴心，从优质床品到精致洗漱用品皆精心挑选，全力呈现“干净、温馨”的核心住宿体验。店内配备LG品牌洗衣房，洗衣烘干一步到位，为长期驻留或商旅出行的宾客提供极大便利。无论您是商务短暂停留、长期办公驻留，还是休闲旅游放松身心，都能在此感受到如家般的贴心与惬意，尽享舒适便捷的旅居时光。",
//   },
//   {
//     hotel_id: 4,
//     name: "北京长富宫饭店",
//     img: "https://dimg04.c-ctrip.com/images/1mc7112000ao1o3m5E45C_W_1280_853_R5_Q70.jpg",
//     address: "北京西城区香厂路41号1幢、2幢",
//     star: 4,
//     time: "2017",
//     price: "1081",
//     state: "1", 
//     //   introduce:
//     //     "桔子水晶北京前门酒店位于北京市西城区香厂路，酒店毗邻前门步行街、大栅栏、天安门广场、故宫博物馆、天坛公园等著名旅游景点，出行便利。酒店作为知名的“设计师酒店”品牌，酒店由国外著名设计师设计，拥有各类装修精美、设施先进的客房，客房音响系统支持蓝牙，Iphone,Ipad和笔记本，并且可与手机和电视直接连接。全部房间可无线上网，配备43寸液晶电视、电动窗帘、客房红外感应取电、智能灯光控制系统，客房隔音系统由清华声学所设计，为您带来安静舒适的睡眠环境，还您一个悠闲、清净的上佳下榻场所。",
//   },
//   {
//     hotel_id: 5,
//     name: "北京万达文华酒店",
//     img: "https://dimg04.c-ctrip.com/images/1mc1312000h1s2zu30DE4_W_1280_853_R5_Q70.jpg",
//     address: "北京昌平区南环路11号",
//     star: 2,
//     time: "2007",
//     price: "1094",
//     state: "0", 
//     introduce:
//       "如家酒店·neo(北京昌平体育馆店)地理位置得天独厚，紧邻八达岭高速出口，交通出行高效便捷。周边绿植繁茂、空气清新，购物场所遍布，更有多处热门景点环绕，无论是出行办事还是休闲观光都十分便利。酒店客房采用简约别致的设计风格，设施齐全且舒适贴心，从优质床品到精致洗漱用品皆精心挑选，全力呈现“干净、温馨”的核心住宿体验。店内配备LG品牌洗衣房，洗衣烘干一步到位，为长期驻留或商旅出行的宾客提供极大便利。无论您是商务短暂停留、长期办公驻留，还是休闲旅游放松身心，都能在此感受到如家般的贴心与惬意，尽享舒适便捷的旅居时光。",
//   },
//   {
//     hotel_id: 6,
//     name: "北京三元桥CitiGO欢阁酒店",
//     img: "https://dimg04.c-ctrip.com/images/1mc3y12000c2ukniw8AAB_W_1280_853_R5_Q70.jpg",
//     address: "北京朝阳区曙光西里甲5号17座",
//     star: 4,
//     time: "2017",
//     price: "820",
//     state: "3", //已驳回
//     reject_ins: "酒店设施不完善，无法满足客户需求",
//     //   introduce:
//     //     "桔子水晶北京前门酒店位于北京市西城区香厂路，酒店毗邻前门步行街、大栅栏、天安门广场、故宫博物馆、天坛公园等著名旅游景点，出行便利。酒店作为知名的“设计师酒店”品牌，酒店由国外著名设计师设计，拥有各类装修精美、设施先进的客房，客房音响系统支持蓝牙，Iphone,Ipad和笔记本，并且可与手机和电视直接连接。全部房间可无线上网，配备43寸液晶电视、电动窗帘、客房红外感应取电、智能灯光控制系统，客房隔音系统由清华声学所设计，为您带来安静舒适的睡眠环境，还您一个悠闲、清净的上佳下榻场所。",
//   },
// ];

// const columns = [
//   {
//     title: "酒店名称",
//     dataIndex: "name",
//     key: "name",
//   },
//   {
//     title: "酒店图片",
//     dataIndex: "img",
//     key: "img",
//     render: (_, record) => (
//       <img
//         src={record.img}
//         alt="酒店"
//         style={{ width: 120, height: 80, objectFit: "cover" }}
//       />
//     ),
//   },
//   {
//     title: "酒店地址",
//     dataIndex: "address",
//     key: "address",
//   },
//   {
//     title: "酒店星级",
//     dataIndex: "star",
//     key: "star",
//     render: (_, record) => {
//       let stars = [];
//       for (let i = 1; i <= record.star; i++) {
//         stars.push(<span key={i}>⭐</span>);
//       }
//       return stars;
//     },
//   },
//   {
//     title: "时间",
//     dataIndex: "time",
//     key: "time",
//   },
//   {
//     title: "酒店价格",
//     dataIndex: "price",
//     key: "price",
//     render: (_, record) => {
//       return <span>￥{record.price} 起</span>;
//     },
//   },
//   // {
//   //   title: "酒店简介",
//   //   dataIndex: "introduce",
//   //   key: "introduce",
//   // },
//   {
//     title: "操作",
//     key: "action",
//     render: (_, record) => (
//       <Space size="middle">
//         <Button color="primary" variant="outlined">
//           {record.state == "0" ? "发布" : "下线"}
//         </Button>
//       </Space>
//     ),
//   },
// ];

// const rowSelection = {
//   onChange: (selectedRowKeys, selectedRows) => {
//     console.log(
//       `selectedRowKeys: ${selectedRowKeys}`,
//       "selectedRowKeys length: ",
//       selectedRowKeys.length,
//       "selectedRows: ",
//       selectedRows,
//     );
//   },
//   getCheckboxProps: (record) => ({
//     disabled: record.name === "Disabled User", // Column configuration not to be checked
//     name: record.name,
//   }),
// };

// export default function Manager() {
//   const [selectionType, setSelectionType] = useState("checkbox");
//   const [alignValue, setAlignValue] = React.useState("center");
//   const onChange = (key) => {
//     console.log(key);
//   };
//   const tabitems = [
//     {
//       key: "1",
//       label: "待审核",
//       children: (
//         <Table
//           rowSelection={{ type: selectionType, ...rowSelection }}
//           dataSource={HotelDetails.filter((item) => item.state === "0")}
//           columns={columns}
//         />
//       ),
//     },
//     {
//       key: "2",
//       label: "已发布",
//       children: (
//         <Table
//           rowSelection={{ type: selectionType, ...rowSelection }}
//           dataSource={HotelDetails.filter((item) => item.state === "1")}
//           columns={columns}
//         />
//       ),
//     },
//     {
//       key: "3",
//       label: "已驳回",
//       children: (
//         <Table
//           rowSelection={{ type: selectionType, ...rowSelection }}
//           dataSource={HotelDetails.filter((item) => item.state === "3")}
//           columns={columns}
//         />
//       ),
//     },
//   ];
//   return (
//     <>
//       <div>Manager</div>
   
//     </>
//   );
// }
    //  <Tabs
    //       defaultActiveKey="1"
    //       items={tabitems}
    //       onChange={onChange}
    //       indicator={{ size: (origin) => origin - 20, align: alignValue }}
    //     />