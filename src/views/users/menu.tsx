import { ProCard } from "@ant-design/pro-components";
import React, { useState, useRef } from 'react';
import Citys from '../../data/city.json';
import {
  Form,
  Input,
  Button,
  Dialog,
  CalendarPicker,
  Popup,
  Slider,
} from 'antd-mobile'
import { Select, Rate } from 'antd';
import dayjs from 'dayjs'
import { useNavigate } from "react-router-dom";

import { Selector } from 'antd-mobile'
type CityItem = {
  cardid: string;
  data: {
    label: string;
    value: string;
  }[];
};
const defaultRange: [Date, Date] = [
  dayjs().toDate(),
  dayjs().add(2, 'day').toDate(),
]

const marks = {
  0: 0,
  100: 100,
  200: 200,
  300: 300,
  400: 400,
  500: 500,
  600: 600,
  700: 700,
  800: 800,
  900: 900,
  1000: 1000,

}

const minday = new Date()

const maxday = new Date()
maxday.setDate(20)
maxday.setMonth(maxday.getMonth() + 1)

interface SearchCardProps {
  cardid: string;
}


const Searchcard: React.FC<SearchCardProps> = ({ cardid }) => {
  // move form binding inside component to avoid hook errors

  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [timeduring, setVal] = useState<[Date, Date] | null>(() => [
    dayjs().subtract(0, 'day').toDate(),
    dayjs().add(2, 'day').toDate(),
  ])

  form.setFieldsValue({ timeduring: timeduring });

  const Getsearch = () => {
    // console.log('Getsearch')
    navigate('/users/searchresult');
  }
  const [visible2, setVisible2] = useState(false)
  // price and star selectors
  const [priceVisible, setPriceVisible] = useState(false);
  const [starVisible, setStarVisible] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);

  const [starValue, setStarValue] = useState<number>(0);

  form.setFieldsValue({ price: priceRange });
  const Citydata = () => {
    const citys = Citys as CityItem[];
    // console.log(citys);

    if (cardid === '国内') {
      return citys.filter((city) => city.cardid === '国内')[0].data.map((item) => ({ label: item.label, value: item.value }));
    }
    else if (cardid === '海外') {
      return citys.filter((city) => city.cardid === '海外')[0].data.map((item) => ({ label: item.label, value: item.value }));
    }
    else {
      return citys.filter((city) => city.cardid === 'else')[0].data.map((item) => ({ label: item.label, value: item.value }));
    }
  }
  const onFinish = (values: any) => {
    Dialog.alert({
      content: <pre>{JSON.stringify(values, null, 2)}</pre>,
    })
  }

  return (
    <div style={{ height: '70vh' }}>

      <Form
        layout='horizontal'
        form={form}
        onFinish={(values) => {
          console.log('onFinish', values);
          localStorage.setItem('search_request', JSON.stringify(values));
          Getsearch()
        }}
        footer={
          <Button
            block
            type='submit'
            color='primary'
            size='large'
          >
            查询
          </Button>
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Form.Item
            name='city'
            rules={[{ required: true, message: '请选择城市!' }]}
            style={{ marginBottom: 0 }}
          >
            <Select
              placeholder='城市'
              style={{ width: 90, flexShrink: 0 }}
              options={Citydata()}
            />
          </Form.Item>
          <Form.Item name='keyword' style={{ marginBottom: 0 }}>
            <Input placeholder='位置/品牌/酒店' />
          </Form.Item>
        </div>
        <Form.Item
          name='timeduring'>
          <div
            onClick={() => {
              setVisible2(true);
            }}
            style={{ cursor: 'pointer' }}
          >
            {timeduring
              ? `${dayjs(timeduring[0]).format('MM月DD日')} - ${dayjs(timeduring[1]).format(
                'MM月DD日',
              )}`
              : '请选择日期'}
            <CalendarPicker
              min={minday}
              max={maxday}
              visible={visible2}
              defaultValue={defaultRange}
              selectionMode='range'
              onClose={() => setVisible2(false)}
              onMaskClick={() => setVisible2(false)}
              onConfirm={timeduring => {
                // console.log(timeduring);
                setVisible2(false);
                // update local state so UI reflects selection
                setVal(timeduring as [Date, Date]);

                form.setFieldsValue({ timeduring: timeduring });
              }}
            />
          </div>
        </Form.Item>
        <div style={{ alignItems: 'center', gap: 8 }}>
          <Form.Item
            name='price'
          >
            <div
              style={{ cursor: 'pointer' }}
              onClick={() => setPriceVisible(true)}
            >
              价格: ￥ {priceRange[0]}  ~ ￥ {priceRange[1]}
            </div>
            <Popup
              visible={priceVisible}
              onMaskClick={() => setPriceVisible(false)}
            >
              <div style={{ padding: 16 }}>
                <div style={{ marginBottom: 8 }}>
                  当前价格：{priceRange[0]} - {priceRange[1]}
                </div>
                <Slider
                  min={0}
                  max={1000}
                  marks={marks}
                  defaultValue={priceRange}
                  range
                  onAfterChange={v => setPriceRange(v as [number, number])}
                />
                <Button block onClick={() => {
                  form.setFieldsValue({ price: priceRange });
                  setPriceVisible(false);
                  // console.log('priceRange', priceRange);
                }}>
                  确定
                </Button>
              </div>
            </Popup>
          </Form.Item>

          <Form.Item
            name='star'
          >
            <div
              style={{ cursor: 'pointer' }}
              onClick={() => setStarVisible(true)}
            >
              星级: {starValue ? '⭐'.repeat(starValue) + '☆'.repeat(5 - starValue) : '☆'.repeat(5)}
            </div>
            <Popup
              visible={starVisible}
              onMaskClick={() => setStarVisible(false)}
            >
              <div style={{ padding: 16, textAlign: 'center' }}>
                <Rate
                  count={5}
                  value={starValue}
                  onChange={v => setStarValue(v)}
                />
                <Button block onClick={() => {
                  form.setFieldsValue({ star: starValue });
                  setStarVisible(false)
                  console.log('starValue', starValue)
                }}>
                  确定
                </Button>
              </div>
            </Popup>
          </Form.Item>
        </div>
        <Form.Item
          name='tags'
        >
          <Selector
            options={[
              {
                label: '免费停车场',
                value: '1',
              },
              {
                label: '洗衣服务',
                value: '2',
              },
              {
                label: '健身房',
                value: '3',
              },
            ]}
            defaultValue={[]}
            style={{
              fontSize: 'small',
              '--border-radius': '100px',
              '--border': 'solid transparent 1px',
              '--checked-border': 'solid var(--adm-color-primary) 1px',
              '--padding': '2px 8px',
            }}
            multiple
            onChange={(arr, extend) => console.log(arr, extend.items)}
          />
        </Form.Item>
      </Form>
    </div>
  );
}
const Searchcard1 = () => <Searchcard cardid="国内" />;
const Searchcard2 = () => <Searchcard cardid="海外" />;
const Searchcard3 = () => <Searchcard cardid="钟点房" />;
const Searchcard4 = () => <Searchcard cardid="民宿" />;
export default function Menu() {
  return (
    <>
      <div>
        <div className="banner" style={{ width: "100%", height: '15vh' }}>
          <img
            style={{ width: "100%", objectFit: "cover" }}
            src="https://dimg04.c-ctrip.com/images/1re1q12000l488bk77D3A.png"
            alt=""
          />
        </div>
        <div style={{ height: '75vh' }}>
          <ProCard
            tabs={{
              type: "card",
            }}
            style={{
              transform: "translateY(-60px)",
              boxShadow:
                " -3px 0px 3px rgb(0 0 0 / 50%),3px 0px 3px rgb(0 0 0 / 50%)",
            }}
          >
            <ProCard.TabPane key="tab1" tab="国内">
              <Searchcard1 />
            </ProCard.TabPane>
            <ProCard.TabPane key="tab2" tab="海外">
              <Searchcard2 />
            </ProCard.TabPane>
            <ProCard.TabPane key="tab3" tab="钟点房">
              <Searchcard3 />
            </ProCard.TabPane>
            <ProCard.TabPane key="tab4" tab="民宿">
              <Searchcard4 />
            </ProCard.TabPane>
          </ProCard>
        </div>
      </div>
    </>
  );
}
