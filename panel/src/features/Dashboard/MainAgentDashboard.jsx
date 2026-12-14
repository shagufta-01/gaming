import { useNavigate } from "react-router-dom";
import Boxes from "./Navs";

function App({socket,userProfileData}) {
    const navigate = useNavigate()
  const handleClick = (index) => {
    console.log("Clicked Box:", index);
    navigate(index===0 ? "/all-users" : index === 1 ? "/conflict-games" : index === 2 ? "/pending-games" : index === 3 ? "/deposit-manual" : index === 4 ? "/withdrawal-manual-request" : `/agent-wise-data?id=${userProfileData?._id}`)
  };

  return <Boxes onBoxClick={handleClick} socket={socket} userProfileData={userProfileData} />;
}

export default App;
