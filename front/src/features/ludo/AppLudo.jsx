import "./styles/App.css";
import React, { useEffect } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { allCoinState } from '../ludo/recoil/atoms'
import _ from "lodash";
import * as states from "./recoil/atoms";
import HomeCenter from "./components/homeCenter";
import StepsGrid from "./components/stepsGrid";
import HomeBox from "./components/homeBox";
import GameSetup from "./components/gameSetup";
import { colorMap, moves, playerOrder } from "./config/constants";
import Dice from './components/dice'
import bg from './assets/bg.jpeg'
import diceBlue from './assets/dice-blue.png'
import diceGreen from './assets/dice-green.png'
import Play from './assets/play.png'
import { Link } from "react-router-dom";
import { IoIosArrowRoundBack } from "react-icons/io";



// function Emulation() {
//   const [currentPlayer, setCurrentPlayer] = useRecoilState(
//     states.currentPlayerState
//   );
//   const [diceState, setDiceState] = useRecoilState(states.currentDiceState);
//   const [blockState, setBlockState] = useRecoilState(states.allBlockState);
//   const [coinState, setCoinState] = useRecoilState(states.allCoinState);
//   const playersList = useRecoilValue(states.currentPlayersListState);
//   // useEffect(() => {
//   //   console.log(JSON.stringify({ blockState, coinState }, 0, 2));
//   // }, [JSON.stringify(coinState), JSON.stringify(blockState)]);
//   console.log(useRecoilState(states.currentDiceState));
//   return (
//     <div>
//       {[1, 2, 3, 4, 5, 6].map((i) => (
//         <button
//           key={i}
//           onClick={() => {
//             setDiceState({
//               num: i,
//               isLocked: false,
//               lastRolledBy: currentPlayer,
//             });
//           }}
//         >
//           {i}
//         </button>
//       ))}
//       <br />
//       {playersList.map((elem, i) => (
//         <button
//           key={i}
//           onClick={() => {
//             setCurrentPlayer(elem);
//           }}
//           style={{ backgroundColor: elem }}
//         >
//           {elem}
//         </button>
//       ))}
//       <div>
//         <span>Enter (eg; p1-t40): </span>
//         <input
//           type="text"
//           onKeyUp={({ code, currentTarget: { value } }) => {
//             if (code === "Enter") {
//               if (value.match(/^[pyrt][0-3]-[pyrt]\d{2}$/)) {
//                 const [coinKey, boxKey] = value.split("-");
//                 const parent = colorMap[coinKey[0]];
//                 if (!playersList.includes(parent)) return;
//                 const oldPosition = coinState[parent][coinKey].position;

//                 setCoinState({
//                   ...coinState,
//                   [parent]: {
//                     ...coinState[parent],
//                     [coinKey]: { position: boxKey, isTurnAvailable: false },
//                   },
//                 });

//                 const oldBlockState = _.cloneDeep(blockState);

//                 oldPosition &&
//                   !oldPosition.includes("home") &&
//                   oldBlockState[oldPosition].splice(
//                     oldBlockState[oldPosition].indexOf(coinKey),
//                     1
//                   );

//                 setBlockState({
//                   ...oldBlockState,
//                   [boxKey]: [
//                     ...new Set([...(oldBlockState[boxKey] || []), coinKey]),
//                   ],
//                 });
//               } else alert("Wrong input!");
//             }
//           }}
//         ></input>
//       </div>
//     </div>
//   );
// }

function AppLudo({ socket }) {
  // console.log(socket);
  //   useEffect(() => {
  //     socket.emit('getUserBattle',userId,gameId);

  // }, [gameId,userId])

  // useEffect(()=>{
  //     socket.on('setGetUserBattle',(res)=>{
  //             if (res.status == false) {
  //             Swal.fire({
  //                 title: res.msg,
  //                 icon: "warning",
  //                 confirmButtonText: "OK",
  //             });
  //         }
  //         if (res?.data?.Status == "new" || res.data.Status == "requested") {
  //             setTimeout(() => {
  //                 socket.on('setGetUserBattle',(res)=>{
  //                     if(res.status === false){
  //                         navigate(-1);
  //                     }
  //                     if (res?.data?.Status == "new" || res?.data?.Status == "requested") {
  //                         navigate(-1);
  //                     } 
  //                 })
  //             }, 10000);
  //         }
  //         else {
  //             setGame(res?.data);
  //         }
  //     });
  // },[gameId])
  useEffect(() => {
    socket.on('diceRolled', (res) => {
      console.log(res);
    })
  }, [socket])
  return (
    <>
      <section className="main_ludo_section">
        <div className="App main_ludo_box" style={{ backgroundImage: `url(${bg})` }}>
          <div className="ludo_back_btn">
            <Link to="#"><IoIosArrowRoundBack className="icon" /></Link>
          </div>
          <GameSetup />
          <div>
            <div className="boardWrapper">
              <div className="innerRow">
                <HomeBox parent="palegreen" parentNew='#05a249' socket={socket} />
                <StepsGrid parent="yellow" parentNew='#ffdf1a' adjacentDirection="leftOrTop" socket={socket} />
                <HomeBox parent="yellow" parentNew='#ffdf1a' socket={socket} />
              </div>
              <div className="innerRow">
                <StepsGrid
                  style={{ transform: "rotate(90deg)" }}
                  parent="palegreen"
                  adjacentDirection="rightOrBottom"
                  parentNew='#04a149'
                  socket={socket}
                />
                <HomeCenter socket={socket} />
                <StepsGrid
                  style={{ transform: "rotate(90deg)" }}
                  parent="royalblue"
                  adjacentDirection="leftOrTop"
                  parentNew='#28afff'
                  socket={socket}
                />
              </div>
              <div className="innerRow">
                <HomeBox parent="tomato" parentNew='#e91b25' socket={socket} />
                <StepsGrid parent="tomato" adjacentDirection="rightOrBottom" parentNew='#e91b25' socket={socket} />
                <HomeBox parent="royalblue" parentNew='#28afff' socket={socket} />
              </div>
            </div>
            {/* {process.env.NODE_ENV === "development" && <Emulation />} */}
          </div>

          <div className="">
            {/* player box */}
            <div className='player_main_box '>
              <div className='player_top_box'>
                <div className='player'>
                  <img src='https://e7.pngegg.com/pngimages/799/987/png-clipart-computer-icons-avatar-icon-design-avatar-heroes-computer-wallpaper-thumbnail.png' />
                  <h4>Player 1</h4>
                </div>

                <div className='player'>
                  {/* <img src={Play} className='img-fluid' alt='' /> */}
                  <Dice socket={socket} />
                </div>

                <div className='player'>
                  <img src='https://e7.pngegg.com/pngimages/799/987/png-clipart-computer-icons-avatar-icon-design-avatar-heroes-computer-wallpaper-thumbnail.png' />
                  <h4>Player 2</h4>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default AppLudo;
