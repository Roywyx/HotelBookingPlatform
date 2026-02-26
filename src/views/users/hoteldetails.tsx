// 用户端酒店详情页，展示酒店信息与预定入口。
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Swiper, Toast, Image, Empty } from 'antd-mobile';
import { Card, Rate, Space, Tag } from 'antd';
import { getSupabaseClient } from '../../lib/supabase';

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
};

const SectionTitle: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ fontSize: 16, fontWeight: 600, margin: '12px 0 8px' }}>{title}</div>
);

export default function Details() {
  const navigate = useNavigate();
  const { hotelId } = useParams();
  const parsedId = Number(hotelId);
  const [hotel, setHotel] = useState<HotelItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client || Number.isNaN(parsedId)) {
      setLoading(false);
      return;
    }
    let active = true;
    const run = async () => {
      try {
        const { data, error } = await client
          .from('hotels')
          .select('*')
          .eq('hotel_id', parsedId)
          .single();
        if (!active) return;
        if (error) {
          setHotel(null);
          setLoading(false);
          return;
        }
        setHotel((data as HotelItem) ?? null);
        setLoading(false);
      } catch {
        if (!active) return;
        setHotel(null);
        setLoading(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [parsedId]);

  if (loading) {
    return (
      <div style={{ padding: 16 }}>
        <Empty description="加载中..." />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div style={{ padding: 16 }}>
        <Empty description="未找到对应酒店信息" />
        <div style={{ marginTop: 16 }}>
          <Button block color="primary" onClick={() => navigate(-1)}>
            返回
          </Button>
        </div>
      </div>
    );
  }

  const handleReserve = () => {
    Toast.show({
      content: '预定功能暂未接入',
    });
  };

  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
        <Swiper autoplay loop>
          {(hotel.img?.length ? hotel.img : ['']).map((url, index) => (
            <Swiper.Item key={`${hotel.hotel_id}-${index}`}>
              <Image
                src={url}
                fit="cover"
                width="100%"
                height={200}
                fallback=""
              />
            </Swiper.Item>
          ))}
        </Swiper>
      </div>

      <Card variant="borderless">
        <div style={{ fontSize: 18, fontWeight: 600 }}>{hotel.name}</div>
        <div style={{ color: '#888', marginTop: 4 }}>{hotel.name_en}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <Rate disabled value={hotel.star} />
          <span>{hotel.star} 星级</span>
        </div>
        <div style={{ marginTop: 8 }}>地址: {hotel.address}</div>
        <div style={{ marginTop: 4 }}>开业时间: {hotel.time}</div>
        {hotel.tags?.length ? (
          <Space size={[6, 6]} wrap style={{ marginTop: 8 }}>
            {hotel.tags.map((tag) => (
              <Tag key={tag} color="blue">
                {tag}
              </Tag>
            ))}
          </Space>
        ) : null}
      </Card>

      <SectionTitle title="酒店简介" />
      <Card variant="borderless">
        <div style={{ lineHeight: 1.6 }}>
          {hotel.introduce?.trim() ? hotel.introduce : '暂无介绍'}
        </div>
      </Card>

      <SectionTitle title="房型与价格" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {hotel.room_types?.length ? (
          hotel.room_types.map((room, index) => (
            <Card key={`${hotel.hotel_id}-room-${index}`} variant="borderless">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{room.type}</div>
                  <div style={{ color: '#888', marginTop: 4 }}>
                    剩余: {room.total} 间
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 16, color: '#ff4d4f', fontWeight: 600 }}>
                    ¥{room.price}
                  </div>
                  <Button size="small" color="primary" onClick={handleReserve}>
                    预定
                  </Button>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card variant="borderless">
            <div style={{ color: '#888' }}>暂无房型信息</div>
          </Card>
        )}
      </div>

      <div style={{ marginTop: 16 }}>
        <Button block color="primary" onClick={handleReserve}>
          预定
        </Button>
      </div>
    </div>
  );
}
