//自动分页列表组件，根据可用高度自动计算每页显示的项目数量，并提供分页功能。
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Col, Pagination, Row } from 'antd';

type AutoPagedListProps<T> = {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  getKey?: (item: T, index: number) => React.Key;
  gutter?: [number, number];
  colSpan?: number;
  listStyle?: React.CSSProperties;
  rowStyle?: React.CSSProperties;
  paginationContainerStyle?: React.CSSProperties;
  paginationBottom?: number;
  paginationFixed?: boolean;
  cardGap?: number;
  fallbackOffset?: number;
};

const AutoPagedList = <T,>({
  items,
  renderItem,
  getKey,
  gutter = [16, 16],
  colSpan = 24,
  listStyle,
  rowStyle,
  paginationContainerStyle,
  paginationBottom = 40,
  paginationFixed = true,
  cardGap = 16,
  fallbackOffset = 224,
}: AutoPagedListProps<T>) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);
  const [cardHeight, setCardHeight] = useState(160);
  const [availableHeight, setAvailableHeight] = useState<number | null>(null);
  const firstCardRef = useRef<HTMLDivElement | null>(null);
  const listAreaRef = useRef<HTMLDivElement | null>(null);

  const total = items.length;
  const pagedItems = useMemo(() => {
    return items.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [items, currentPage, pageSize]);
  //计算每页显示的项目数量，基于可用高度和单个项目的高度动态调整。窗口或项目大小变化时重新计算。
  useEffect(() => {
    const updatePageSize = () => {
      const height =
        availableHeight ?? (window.innerHeight - fallbackOffset);
      const perCard = Math.max(1, Math.ceil(cardHeight));
      const full = Math.floor(height / perCard);
      const remainder = height - full * perCard;
      const nextSize = Math.max(1, remainder >= perCard ? full + 1 : full);
      setPageSize(nextSize);
      setCurrentPage((prev) => {
        const maxPage = Math.max(1, Math.ceil(total / nextSize));
        return Math.min(prev, maxPage);
      });
    };
    updatePageSize();
    window.addEventListener('resize', updatePageSize);
    return () => {
      window.removeEventListener('resize', updatePageSize);
    };
  }, [cardHeight, availableHeight, total, fallbackOffset]);
//测量第一个项目的高度，以动态调整每页显示的项目数量。
  useEffect(() => {
    if (!firstCardRef.current) return;
    const observer = new ResizeObserver(() => {
      const rect = firstCardRef.current?.getBoundingClientRect();
      if (rect?.height) {
        setCardHeight(rect.height + cardGap);
      }
    });
    observer.observe(firstCardRef.current);
    return () => {
      observer.disconnect();
    };
  }, [cardGap]);
//测量列表区域的可用高度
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

  const paginationNode = (
    <Pagination
      align="center"
      current={currentPage}
      pageSize={pageSize}
      total={total}
      onChange={(page) => {
        setCurrentPage(page);
      }}
    />
  );

  return (
    <>
      <div
        ref={listAreaRef}
        style={{
          flex: 1,
          overflow: 'hidden',
          paddingBottom: 16,
          ...listStyle,
        }}
      >
        <Row gutter={gutter} style={{ marginTop: 16, ...rowStyle }}>
          {pagedItems.map((item, index) => (
            <Col span={colSpan} key={getKey ? getKey(item, index) : index}>
              <div ref={index === 0 ? firstCardRef : undefined}>
                {renderItem(item, index)}
              </div>
            </Col>
          ))}
        </Row>
      </div>
      {paginationFixed ? (
        <div
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: paginationBottom,
            paddingTop: 16,
            ...paginationContainerStyle,
          }}
        >
          {paginationNode}
        </div>
      ) : (
        paginationNode
      )}
    </>
  );
};

export default AutoPagedList;
