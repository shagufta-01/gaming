import React, { useEffect, useState } from "react";
import "./Boxes.css";

export default function Navs({ onBoxClick,socket, userProfileData}) {
  const boxes = [
    "All Users",
    "Conflict Games",
    "Pending Games",
    "Deposit Manual Request",
    "Withdraw Manual Request",
    "Your Record",
  ];

       const [withdrawalReqTodayView, setWithdrawReqTodayView] = useState([])
  

  useEffect(() => {
        socket.on("setwithdrawOverviewAdmin", (res) => {
            try {
                setWithdrawReqTodayView(res.dataResultToday);
            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setwithdrawOverviewAdmin");
        };
    }, [socket]);
  return (
    <div className="boxes-container">
      {boxes.map((item, index) => (
        <div
          key={index}
          className="box-item"
          onClick={() => onBoxClick && onBoxClick(index,userProfileData)}
        >
          {item}
        </div>
      ))}
    </div>
  );
}
