// import React from 'react'
// import { NavLink } from 'react-router-dom'
// import { SlHome } from 'react-icons/sl'
// import { BsWallet } from 'react-icons/bs'
// import { FiUser, FiUsers } from 'react-icons/fi'
// import { BiMessageSquareDetail } from 'react-icons/bi'
// const Footer = () => {
//     const token = localStorage.getItem('access_token');
//     return (
//         <>
//             {token &&
//                 <div className='footer_main_div'>
//                     <nav className='bottom_link_main'>
//                         <NavLink
//                             exact
//                             to='/home'
//                             className='bottom_link '
//                             activeClassName='active_link'
//                         >
//                             <SlHome className='sidebar_link_icon' />
//                             <span> Home</span>
//                         </NavLink>
//                         <NavLink
//                             exact
//                             to='/wallet'
//                             className='bottom_link '
//                             activeClassName='active_link'
//                         >
//                             <BsWallet className='sidebar_link_icon' />

//                             <span> My wallet</span>
//                         </NavLink>
//                         <NavLink
//                             exact
//                             to='/refer'
//                             className='bottom_link '
//                             activeClassName='active_link'
//                         >
//                             <FiUsers className='sidebar_link_icon' />

//                             <span> Refer</span>
//                         </NavLink>
//                         <NavLink
//                             exact
//                             to='/support'
//                             className='bottom_link '
//                             activeClassName='active_link'
//                         >
//                             <BiMessageSquareDetail className='sidebar_link_icon' />

//                             <span> Support</span>
//                         </NavLink>
//                         <NavLink
//                             exact
//                             to='/Profile'
//                             className='bottom_link '
//                             activeClassName='active_link'
//                         >
//                             <FiUser className='sidebar_link_icon' />

//                             <span> Profile</span>
//                         </NavLink>
//                     </nav>
//                 </div>
//             }
//         </>
//     )
// }

// export default Footer

import React from "react";
import { NavLink } from "react-router-dom";
import { SlHome } from "react-icons/sl";
import { BsWallet } from "react-icons/bs";
import { FiUser, FiUsers } from "react-icons/fi";
import { BiMessageSquareDetail } from "react-icons/bi";
import {
  MdAccountBalance,
  MdManageAccounts,
  MdOutlineAccountBalanceWallet,
  MdOutlineMobileScreenShare,
} from "react-icons/md";
const Footer = () => {
  const token = localStorage.getItem("access_token");
  return (
    <>
      {token && (
        <div className="footer_main_div">
          <nav className="bottom_link_main">
            <NavLink
              exact
              to="/home"
              className="bottom_link"
              activeClassName="active_link"
            >
              <SlHome className="sidebar_link_icon" />

              <span> Home</span>
            </NavLink>
            <NavLink
              exact
              to="/support"
              className="bottom_link "
              activeClassName="active_link"
            >
              <BiMessageSquareDetail className="sidebar_link_icon" />
              <span> Support</span>
            </NavLink>
            <NavLink
              exact
              to="/refer"
              className="bottom_link "
              activeClassName="active_link"
            >
              <MdOutlineMobileScreenShare className="sidebar_link_icon" />

              <span> Refer</span>
            </NavLink>
            {/* <NavLink
              exact
              to="/home"
              className="bottom_link middle_bottom_link"
              activeClassName="active_link"
            >
              <SlHome className="sidebar_link_icon" />

              <span> Home</span>
            </NavLink> */}

            <NavLink
              exact
              to="/wallet"
              className="bottom_link "
              activeClassName="active_link"
            >
              <MdOutlineAccountBalanceWallet className="sidebar_link_icon" />

              <span> Wallet</span>
            </NavLink>
            <NavLink
              exact
              to="/profile"
              className="bottom_link "
              activeClassName="active_link"
            >
              <MdManageAccounts className="sidebar_link_icon" />

              <span> Profile</span>
            </NavLink>
          </nav>
        </div>
      )}
    </>
  );
};

export default Footer;
