import { Dropdown, Tag, Selector } from "antd-mobile";
import React from "react";
// import HotelDetails from "../../data/hotelDetails.json";

import { getSupabaseClient } from "../../lib/supabase";
import Citys from "../../data/city.json";
import dayjs from "dayjs";
import { RightOutline } from "antd-mobile-icons";
import { useNavigate } from "react-router-dom";
const citylist = Citys[2].data;

const supabase = getSupabaseClient();
async function getHotellist() {
  const { data, error } = await supabase.from("hotels").select("*").eq("state", '1');;
  if (error) {
    console.error(error);
    return error;
  } else {
    console.log("data", data);
    return data;
  }
}

const HotelDetails=await getHotellist()
// const HotelList = HotelDetails.map((Hotelitem) => {
//   return Hotelitem;
// });

const SerachList = ()=> {
  const Navigate = useNavigate();
  console.log("SerachListHotelDetails", HotelDetails);

  return (
    <div style={{ marginTop: "15px" }}>
      {HotelDetails.map((hotel) => {
        return (
          <div
            className="item"
            style={{
              height: "25vh",
              display: "flex",
              background: "white",
              margin: "5px 0",
            }}
            onClick={() => {
              // console.log(hotel.hotel_id)
              Navigate(`/users/hotelDetail/${hotel.hotel_id}`);
            }}
          >
            <div className="img" style={{ height: "100%", width: "25%" }}>
              <img
                src={hotel.img}
                alt=""
                style={{
                  borderRadius: "10px",
                  overflow: "hiddden",
                  height: "100%",
                  objectFit: "cover",
                  width: "100%",
                }}
              />
            </div>
            <div
              className="info"
              style={{
                padding: "0 8px",
                flex: 1,
                display: "flex",
                flexFlow: "column",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: "15px", fontWeight: "600" }}>
                {hotel.name}
              </span>
              <span style={{ fontSize: "15px" }}>
                {"💎".repeat(hotel.star)}
              </span>
              <span style={{ fontSize: "15px", fontWeight: "600" }}>
                <span
                  style={{
                    background: "#49b1c1",
                    padding: "2px",
                    fontSize: "small",
                    fontWeight: "600",
                    borderRadius: "0 0 8px 0",
                    color: "white",
                  }}
                >
                  {hotel.score}
                </span>
                <span style={{ marginLeft: "5px", fontWeight: "400" }}>
                  {hotel.commitsLen}点评 {hotel.collectLen}收藏
                </span>
              </span>
              <div>
                {hotel.tags.map((tag) => {
                  return (
                    <Tag
                      color="primary"
                      fill="outline"
                      style={{ marginRight: "3px" }}
                    >
                      {tag}
                    </Tag>
                  );
                })}
                {/* */}
              </div>
              <div style={{ fontSize: "small", color: "#3f6ac5" }}>
                {hotel.shortintroduce}
              </div>
              <span
                style={{
                  color: "#5561fa",
                  fontSize: "16px",
                  fontWeight: "400",
                  display: "flex",
                  flexFlow: "row-reverse",
                }}
              >
                <span>
                  ￥
                  <span
                    style={{
                      margin: "0 3px",
                      fontSize: "25px",
                      fontWeight: "600",
                    }}
                  >
                    {hotel.minprice}
                  </span>
                  起
                </span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
export default function Searchresult() {
  const searchrequest = JSON.parse(localStorage.getItem("search_request"));
  // const cityname=searchrequest.city
  const cityname = () => {
    // console.log(citylist)
    const cityitem = citylist.filter(
      (city) => city.value === searchrequest.city,
    );
    return cityitem[0].label;
    // console.log('cityitem',cityitem)
  };
  function calculateNights(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // 计算相差的毫秒数，转换为天数
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  }
  return (
    <div
      style={{
        height: "90vh",
        position: "relative",
        top: "5px",
      }}
    >
      <div className="info" style={{ background: "white" }}>
        <div className="searchdetail">
          <div
            style={{
              width: "calc(100% - 20px)",
              display: "flex",
              fontSize: "15px",
              flexDirection: "row",
              fontWeight: 500,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                color: "#137decb5",
                margin: "3px",
                width: "0px",
                textWrap: "wrap",
              }}
            >
              {cityname()}
            </div>
            <div style={{ display: "flex", flexFlow: "column", margin: "3px" }}>
              <span>
                住{" "}
                <span style={{ color: "#137decb5" }}>
                  {dayjs(searchrequest.timeduring[0]).format("MM-DD")}
                </span>
              </span>
              <span>
                离{" "}
                <span style={{ color: "#137decb5" }}>
                  {dayjs(searchrequest.timeduring[1]).format("MM-DD")}
                </span>
              </span>
            </div>
            <div style={{ color: "#137decb5", margin: "3px" }}>
              {calculateNights(
                searchrequest.timeduring[0],
                searchrequest.timeduring[1],
              )}
              晚
            </div>
            <Tag
              round
              color="#2db7f5"
              style={{ marginLeft: 8, fontSize: "15px" }}
            >
              <span
                style={{
                  display: "block",
                  height: "15px",
                  textAlign: "center",
                }}
              >
                {searchrequest.keyword
                  ? searchrequest.keyword
                  : "未选择位置/品牌/酒店"}
              </span>
            </Tag>
          </div>
        </div>
        <div className="classify">
          <Dropdown>
            <Dropdown.Item key="sorter" title="欢迎度排序">
              <div style={{ padding: 12, fontSize: "13px", fontWeight: "200" }}>
                热度 高 <RightOutline />低
                <br />
                热度 低 <RightOutline />高
                <br />
              </div>
            </Dropdown.Item>
            <Dropdown.Item key="bizop" title="位置距离">
              <div style={{ padding: 12, fontSize: "13px", fontWeight: "200" }}>
                距离 近 <RightOutline />远
                <br />
                距离 远 <RightOutline />近
                <br />
              </div>
            </Dropdown.Item>
            <Dropdown.Item key="more" title="价格/星级">
              <div style={{ padding: 12, fontSize: "13px", fontWeight: "200" }}>
                价格 高 <RightOutline />低
                <br />
                价格 低 <RightOutline />高
                <br />
                星级 低 <RightOutline />高
                <br />
                星级 低 <RightOutline />高
                <br />
              </div>
            </Dropdown.Item>
          </Dropdown>
          <Selector
            options={[
              {
                label: "大床房",
                value: "1",
              },
              {
                label: "含早餐",
                value: "2",
              },
              {
                label: "免费兑早餐",
                value: "3",
              },
              {
                label: "学生特惠",
                value: "3",
              },
            ]}
            style={{
              fontSize: "small",
              "--border": "solid transparent 1px",
              "--checked-border": "solid var(--adm-color-primary) 1px",
              "--padding": "2px 8px",
            }}
            defaultValue={[]}
            multiple
            onChange={(arr, extend) => console.log(arr, extend.items)}
          />
        </div>
      </div>
      <SerachList />
    </div>
  );
}
