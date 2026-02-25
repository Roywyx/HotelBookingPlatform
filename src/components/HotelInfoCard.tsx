import React from 'react';
import { Button, Card, Progress, Space } from 'antd';
import type { ButtonProps } from 'antd';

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

type HotelCardAction = {
  key: string;
  label: React.ReactNode;
  onClick: () => void;
  type?: ButtonProps['type'];
  style?: React.CSSProperties;
};

type HotelInfoCardProps = {
  hotel: HotelItem;
  title?: React.ReactNode;
  detailLevel?: 'full' | 'compact';
  showStatus?: boolean;
  showRejectReason?: boolean;
  actions?: HotelCardAction[];
};

const STATUS_MAP: Record<string, { label: string; percent: number; color: string }> = {
  // 审核中0 审核通过1 不通过2
  '0': { label: '审核中', percent: 50, color: '#faad14' },
  '1': { label: '审核通过', percent: 100, color: '#52c41a' },
  '2': { label: '不通过', percent: 1, color: '#ff4d4f' },
};

const renderStatus = (state: string) => {
  const { label, percent, color } = STATUS_MAP[state] || STATUS_MAP['0'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Progress style={{ flex: 1, margin: 0 }} percent={percent} strokeColor={color} />
      <span>{label}</span>
    </div>
  );
};

const HotelInfoCard: React.FC<HotelInfoCardProps> = ({
  hotel,
  title,
  detailLevel = 'full',
  showStatus = true,
  showRejectReason = true,
  actions,
}) => {
  const extra = actions?.length ? (
    <Space size="large">
      {actions.map((action) => (
        <Button
          key={action.key}
          type={action.type ?? 'text'}
          style={{ color: '#162275', padding: 10, ...action.style }}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      ))}
    </Space>
  ) : undefined;

  return (
    <Card title={title ?? hotel.name} variant="borderless" extra={extra}>
      <div>{hotel.address}</div>
      {detailLevel === 'full' ? (
        <>
          <div>星级：{hotel.star}</div>
          <div>开业时间：{hotel.time}</div>
        </>
      ) : null}
      {showStatus ? renderStatus(hotel.state) : null}
      {showRejectReason && hotel.reject_ins ? (
        <div style={{ color: '#ff4d4f' }}>驳回原因: {hotel.reject_ins}</div>
      ) : null}
    </Card>
  );
};

export default HotelInfoCard;
