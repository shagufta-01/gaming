import React, { useEffect, useState } from "react";
import { IoHomeOutline, IoDocumentTextOutline, IoQrCode } from "react-icons/io5";
import { FiUserCheck } from "react-icons/fi";
import { LuUsers2, LuUserCheck } from "react-icons/lu";
import { FiUserPlus, FiUserX } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";
import { img_base_url } from "../../utils/commonApiService";
import { PiUserCircleMinus } from "react-icons/pi";
import { MdOutlinePendingActions } from "react-icons/md";
import {
  MdLockOutline,
  MdOutlinePending,
  MdKeyboardDoubleArrowDown,
  MdKeyboardDoubleArrowUp,
  MdOutlineCasino,
  MdAdd,
  MdOutlineDoneAll,
  MdOutlineClose,
  MdOutlineRunningWithErrors,
  MdFormatListBulleted,
  MdClose,
} from "react-icons/md";
import {
  IoList,
  IoSettingsOutline,
  IoNotificationsOutline,
  IoGiftOutline,
} from "react-icons/io5";
import { GiRunningNinja, GiMoneyStack } from "react-icons/gi";
import { TbReportSearch } from "react-icons/tb";
import { FaRegMoneyBillAlt, FaLongArrowAltRight } from "react-icons/fa";
import { TbLockCancel } from "react-icons/tb";
import { LuUnlock } from "react-icons/lu";
import { RiUserForbidLine } from "react-icons/ri";
import { GrUserNew } from "react-icons/gr";

const Sidebar = ({ socket, size, permissions }) => {
  const userId = localStorage.getItem("userId");

  const [settingData, setSettngData] = useState();
  const [userProfile, setUserProfile] = useState([]);

  // const userId = localStorage.getItem("userId")
  // State to manage the visibility of dropdown menus
const [dropdownVisible, setDropdownVisible] = useState({
  admin: false,
  gameList: false,
  users: false,
  games: false,
  request: false,
  transaction: false,
  setting: false,
  addQR: false,
  report: false,
});

  // Function to toggle dropdown visibility
  const toggleDropdown = (dropdownName) => {
    const updatedDropdownVisible = {};

    // Close all dropdowns except the one being toggled
    Object.keys(dropdownVisible).forEach((name) => {
      updatedDropdownVisible[name] =
        name === dropdownName ? !dropdownVisible[name] : false;
    });

    setDropdownVisible(updatedDropdownVisible);
  };

  const [isOpen, setIsOpen] = useState(true);

  // =========Site setting data===========
  useEffect(() => {
    socket.emit("settingList", null);
    socket.emit("getUserProfile", userId);
  }, [size]);

  useEffect(() => {
    socket.on("setSettingList", (res) => {
      setSettngData(res?.data[0]);
    });
  }, [socket, size]);
  useEffect(() => {
    socket.on("setUserProfile", (res) => {
      setUserProfile(res.data);
    });
  }, [socket, size]);

  return (
    <>
      <section className={isOpen ? "header" : "header close"}>
        <div className="dd">
          <div className="wui-side-menu open pinned" data-wui-theme="dark">
            <div className="logo">
              <Link to="/home">
                {" "}
                <img
                  src={`${img_base_url}${settingData?.Logo}`}
                  alt=""
                  className="img-fluid main_logo_img"
                />
              </Link>
            </div>
            <nav>
              <ul className="wui-side-menu-items">
                {userId !== "67d3f194201afa9d98254151" && (
                  <>
                    {permissions?.home && (
                      <li>
                        <NavLink
                          exact
                          to="/home"
                          className="wui-side-menu-item "
                          activeClassName="active_link"
                        >
                          <p>
                            <IoHomeOutline className="icons" />
                            <span> Home</span>
                          </p>
                        </NavLink>
                      </li>
                    )}

                    {/* Admin Management */}

                    {userProfile.user_type === "Admin" &&
                      permissions?.agents && (
                        <li className="dropdown">
                          <a
                            href="#"
                            onClick={() => toggleDropdown("admin")}
                            className="wui-side-menu-item"
                          >
                            <p>
                              <FiUserCheck className="icons" />
                              <span> Agents</span>
                            </p>
                            <span>{dropdownVisible.admin ? "▲" : "▼"}</span>
                          </a>

                          {dropdownVisible.admin && userProfile.user_type === "Admin" && (
                            <ul className="dropdown-content">
                              {permissions?.allAgents && (
                                <li>
                                  <NavLink
                                    exact
                                    to="/all-agents"
                                    className="wui-side-menu-item"
                                    activeClassName="active_link"
                                  >
                                    <LuUsers2 className="icons" />
                                    <span> All Agents</span>
                                  </NavLink>
                                </li>
                              )}
                              {permissions?.addNewAgent && userProfile.user_type === "Admin" && (
                                <li>
                                  <NavLink
                                    exact
                                    to="/add-new-agent"
                                    className="wui-side-menu-item"
                                    activeClassName="active_link"
                                  >
                                    <FiUserPlus className="icons" />
                                    <span> Add New Agent</span>
                                  </NavLink>
                                </li>
                              )}
                            </ul>
                          )}
                        </li>
                      )}

                    {/* User Management */}
                    {permissions?.users && (
                      <li className="dropdown">
                        <a
                          href="#"
                          onClick={() => toggleDropdown("users")}
                          className="wui-side-menu-item"
                        >
                          <p>
                            <LuUsers2 className="icons" />
                            <span> Users</span>
                          </p>
                          <span> {dropdownVisible.users ? "▲" : "▼"}</span>
                        </a>

                        {dropdownVisible.users && (
                          <ul className="dropdown-content">
                            {permissions?.allUsers && (
                              <li>
                                <NavLink
                                  exact
                                  to="/chat"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <LuUsers2 className="icons" />
                                  <span> Support</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.allUsers && (
                              <li>
                                <NavLink
                                  exact
                                  to="/all-users"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <LuUsers2 className="icons" />
                                  <span> All User</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.allUsers && (
                              <li>
                                <NavLink
                                  exact
                                  to="/new-users"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <GrUserNew className="icons" />
                                  <span> New User</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.allUsers && (
                              <li>
                                <NavLink
                                  exact
                                  to="/old-users"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <GrUserNew className="icons" />
                                  <span> Old User</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.allUsers && (
                              <li>
                                <NavLink
                                  exact
                                  to="/refer-users"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <GrUserNew className="icons" />
                                  <span> Refer Users</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.pendingKyc && (
                              <li>
                                <NavLink
                                  exact
                                  to="/pending-kyc"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <PiUserCircleMinus className="icons" />
                                  <span> Pending KYC</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.completedKyc && (
                              <li>
                                <NavLink
                                  exact
                                  to="/completed-kyc"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <LuUserCheck className="icons" />
                                  <span> Completed KYC</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.lockedUser && (
                              <li>
                                <NavLink
                                  exact
                                  to="/locked-user"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdLockOutline className="icons" />
                                  <span> Locked User</span>
                                </NavLink>
                              </li>
                            )}
                          </ul>
                        )}
                      </li>
                    )}

                    {permissions?.transactions && (
                     <li className="dropdown">
  <a
    href="#"
    onClick={() => toggleDropdown("request")}
    className="wui-side-menu-item"
  >
    <p>
      <MdOutlinePendingActions className="icons" />
      <span> Requests</span>
    </p>
    <span>
      {dropdownVisible.request ? "▲" : "▼"}
    </span>
  </a>

  {dropdownVisible.request && (
    <ul className="dropdown-content">
      <li>
        <NavLink
          exact
          to="/deposit-manual-direct"
          className="wui-side-menu-item"
          activeClassName="active_link"
        >
          <MdKeyboardDoubleArrowDown className="icons" />
          <span> Manual Deposit Direct</span>
        </NavLink>
      </li>

      <li>
        <NavLink
          exact
          to="/deposit-manual"
          className="wui-side-menu-item"
          activeClassName="active_link"
        >
          <MdKeyboardDoubleArrowDown className="icons" />
          <span> Deposit Manual Request</span>
        </NavLink>
      </li>

      <li>
        <NavLink
          exact
          to="/withdrawal-manual-request"
          className="wui-side-menu-item"
          activeClassName="active_link"
        >
          <MdKeyboardDoubleArrowUp className="icons" />
          <span> Withdrawal Manual Request</span>
        </NavLink>
      </li>
    </ul>
  )}
</li>
                    )}

                    {permissions?.transactions && (
                      <li className="dropdown">
                        <a
                          href="#"
                          onClick={() => toggleDropdown("transaction")}
                          className="wui-side-menu-item"
                        >
                          <p>
                            <IoList className="icons" />
                            <span> Transactions</span>
                          </p>
                          <span>
                            {" "}
                            {dropdownVisible.transaction ? "▲" : "▼"}
                          </span>
                        </a>

                        {dropdownVisible.transaction && (
                          <ul className="dropdown-content">
                            <li>
                              <NavLink
                                exact
                                to="/agent-wise-data"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <MdKeyboardDoubleArrowDown className="icons" />
                                <span> Agent Wise Data</span>
                              </NavLink>
                            </li>
                            {permissions?.earning && <li>
                              <NavLink
                                exact
                                to="/per-day-record"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <MdKeyboardDoubleArrowDown className="icons" />
                                <span> Per Day Record</span>
                              </NavLink>
                            </li>}
                            {permissions?.depositHistory && (
                              <li>
                                <NavLink
                                  exact
                                  to="/deposit-history"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdKeyboardDoubleArrowDown className="icons" />
                                  <span> Deposit History</span>
                                </NavLink>
                              </li>
                            )}

                            {/* } */}

                            <li>
                              <NavLink
                                exact
                                to="/deposit-manual-history"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <MdKeyboardDoubleArrowDown className="icons" />
                                <span> Deposit Manual History</span>
                              </NavLink>
                            </li>

                            {permissions?.withdrawlHistory && (
                              <li>
                                <NavLink
                                  exact
                                  to="/Withdrawal-history"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdKeyboardDoubleArrowUp className="icons" />
                                  <span> Withdrawal History</span>
                                </NavLink>
                              </li>
                            )}

                            {userProfile.user_type === "Admin" && (
                              <li>
                                <NavLink
                                  exact
                                  to="/daily-report-card"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdKeyboardDoubleArrowUp className="icons" />
                                  <span> Daily Report</span>
                                </NavLink>
                              </li>
                            )}
                            {/* {permissions?.allWithdrawlReq && <li>
                                                    <NavLink
                                                        exact
                                                        to='/withdrawal-request'
                                                        className="wui-side-menu-item"
                                                        activeClassName='active_link'
                                                    >
                                                        <MdKeyboardDoubleArrowUp className='icons' />
                                                        <span> Withdrawal Request</span>
                                                    </NavLink>
                                                </li>}  */}

                            {/* <li>
                                                    <NavLink
                                                        exact
                                                        to='/withdrawal-manual-history'
                                                        className="wui-side-menu-item"
                                                        activeClassName='active_link'
                                                    >
                                                        <MdKeyboardDoubleArrowUp className='icons' />
                                                        <span> Withdrawal Manual History</span>
                                                    </NavLink>
                                                </li> */}
                          </ul>
                        )}
                      </li>
                    )}

                    {/* Games Details */}
                    {permissions?.gamesDetails && (
                      <li className="dropdown">
                        <a
                          href="#"
                          onClick={() => toggleDropdown("games")}
                          className="wui-side-menu-item"
                        >
                          <p>
                            <MdOutlineCasino className="icons" />
                            <span> Games Details</span>
                          </p>
                          <span> {dropdownVisible.games ? "▲" : "▼"}</span>
                        </a>

                        {dropdownVisible.games && (
                          <ul className="dropdown-content">
                            {permissions?.allChallenge && (
                              <li>
                                <NavLink
                                  exact
                                  to="/all-games"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <IoList className="icons" />
                                  <span>View All Games</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.newChallenge && (
                              <li>
                                <NavLink
                                  exact
                                  to="/new-games"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdAdd className="icons" />
                                  <span>New Battle</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.completedChallenge && (
                              <li>
                                <NavLink
                                  exact
                                  to="/completed-games"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdOutlineDoneAll className="icons" />
                                  <span>Completed Games</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.conflictChallenge && (
                              <li>
                                <NavLink
                                  exact
                                  to="/conflict-games"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdOutlineRunningWithErrors className="icons" />
                                  <span>Conflict Games</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.runningChallenge && (
                              <li>
                                <NavLink
                                  exact
                                  to="/running-games"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <GiRunningNinja className="icons" />
                                  <span>Running Games</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.cancelledChallenge && (
                              <li>
                                <NavLink
                                  exact
                                  to="/cancelled-games"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdOutlineClose className="icons" />
                                  <span>Cancelled Games</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.conflictChallenge && (
                              <li>
                                <NavLink
                                  exact
                                  to="/pending-games"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdOutlinePending className="icons" />
                                  <span>Pending Games</span>
                                </NavLink>
                              </li>
                            )}
                          </ul>
                        )}
                      </li>
                    )}

                    {/* settings */}
                    {permissions?.settings && (
                      <li className="dropdown">
                        <a
                          href="#"
                          onClick={() => toggleDropdown("setting")}
                          className="wui-side-menu-item"
                        >
                          <p>
                            <IoSettingsOutline className="icons" />
                            <span> Settings</span>
                          </p>
                          <span> {dropdownVisible.setting ? "▲" : "▼"}</span>
                        </a>

                        {dropdownVisible.setting && (
                          <ul className="dropdown-content">
                            <li>
                              <NavLink
                                exact
                                to="/website-setting"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <IoSettingsOutline className="icons" />
                                <span> Website Setting</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/notification"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <IoNotificationsOutline className="icons" />
                                <span> Notification</span>
                              </NavLink>
                            </li>

                            {userProfile.user_type === "Admin"&&<li>
                              <NavLink
                                exact
                                to="/game-list"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <MdFormatListBulleted className="icons" />
                                <span> Games List</span>
                              </NavLink>
                            </li>}
                            {userProfile.user_type === "Admin" && <li>
                              <NavLink
                                exact
                                to="/add-new-game"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <MdAdd className="icons" />
                                <span> Add New Game</span>
                              </NavLink>
                            </li>}


                          </ul>
                        )}
                      </li>
                    )}


                    {/* Add QR Code */}
                    {permissions?.settings && (
                    <li className="dropdown">
                      <a
                        href="#"
                        onClick={() => toggleDropdown("addQR")}
                        className="wui-side-menu-item"
                      >
                        <p>
                          <IoQrCode className="icons" />
                          <span> QR Change</span>
                        </p>
                        <span> {dropdownVisible.addQR ? "▲" : "▼"}</span>
                      </a>

                      {dropdownVisible.addQR && (
                        <ul className="dropdown-content">
                          <li>
                            <NavLink
                              exact
                              to="/update-qr"
                              className="wui-side-menu-item"
                              activeClassName="active_link"
                            >
                              <IoQrCode className="icons" />
                              <span> Update QR</span>
                            </NavLink>
                          </li>



                        </ul>
                      )}
                    </li>
                     )} 
                  </>
                )}
                {/* report */}
                {userProfile.user_type === "Admin" && permissions?.reports && (
                  <li className="dropdown">
                    <a
                      href="#"
                      onClick={() => toggleDropdown("report")}
                      className="wui-side-menu-item"
                    >
                      <p>
                        <TbReportSearch className="icons" />
                        <span> Reports</span>
                      </p>
                      <span> {dropdownVisible.report ? "▲" : "▼"}</span>
                    </a>

                    {userProfile.user_type === "Admin" && dropdownVisible.report && (
                      <ul className="dropdown-content">
                        {permissions?.depositReport && (
                          <li>
                            {" "}
                            <NavLink
                              exact
                              to="/deposite-report"
                              className="wui-side-menu-item"
                              activeClassName="active_link"
                            >
                              <MdKeyboardDoubleArrowDown className="icons" />
                              <span> Deposit Report</span>
                            </NavLink>
                          </li>
                        )}

                        {permissions?.withdrawalReport && (
                          <li>
                            <NavLink
                              exact
                              to="/withdrawal-report"
                              className="wui-side-menu-item"
                              activeClassName="active_link"
                            >
                              <MdKeyboardDoubleArrowUp className="icons" />
                              <span> Withdrawal Report</span>
                            </NavLink>
                          </li>
                        )}

                        {userId !== "67d3f194201afa9d98254151" && (
                          <>
                            {permissions?.totalCommission && (
                              <li>
                                <NavLink
                                  exact
                                  to="/admin-earning-report"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <GiMoneyStack className="icons" />
                                  <span> Admin Earning Report</span>
                                </NavLink>
                              </li>
                            )}

                            {permissions?.bonusReport && (
                              <li>
                                <NavLink
                                  exact
                                  to="/bonus-report"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <IoGiftOutline className="icons" />
                                  <span> Bonus Report</span>
                                </NavLink>
                              </li>
                            )}

                            {permissions?.penaltyReport && (
                              <li>
                                <NavLink
                                  exact
                                  to="/penalty-report"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdClose className="icons" />
                                  <span> Penalty Report</span>
                                </NavLink>
                              </li>
                            )}

                            {permissions?.withdrawalReport && (
                              <li>
                                <NavLink
                                  exact
                                  to="/emergency-charges-report"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <MdKeyboardDoubleArrowUp className="icons" />
                                  <span> Emergency Charges Report</span>
                                </NavLink>
                              </li>
                            )}

                            <li>
                              <NavLink
                                exact
                                to="/referral-report"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaRegMoneyBillAlt className="icons" />
                                <span> Per Day Referral Earning</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/referral-reedem-report"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaRegMoneyBillAlt className="icons" />
                                <span> Per Day Referral Reedem Earning</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/complete-kyc-report"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FiUserCheck className="icons" />
                                <span> Complete Kyc Report</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/blocked-user"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <RiUserForbidLine className="icons" />
                                <span> Blocked User</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/unblocked-report"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FiUserCheck className="icons" />
                                <span> Unblocked User </span>
                              </NavLink>
                            </li>
                            {permissions?.inactiveUserReport && (
                              <li>
                                <NavLink
                                  exact
                                  to="/inactive-user"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <FiUserX className="icons" />
                                  <span> Inactive User</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.otpLockedUserReport && (
                              <li>
                                <NavLink
                                  exact
                                  to="/locked-user-report"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <TbLockCancel className="icons" />
                                  <span> OTP Locked User</span>
                                </NavLink>
                              </li>
                            )}
                            {permissions?.otpUnlockedUserReport && (
                              <li>
                                <NavLink
                                  exact
                                  to="/unlocked-user-report"
                                  className="wui-side-menu-item"
                                  activeClassName="active_link"
                                >
                                  <LuUnlock className="icons" />

                                  <span> OTP Unlocked User</span>
                                </NavLink>
                              </li>
                            )}
                          </>
                        )}
                      </ul>
                    )}
                  </li>
                )}

                {/* Page Settings */}

                {/* {userId !== "67d3f194201afa9d98254151" && (
                  <>
                    {permissions?.pageSetting && (
                      <li className="dropdown">
                        <a
                          href="#"
                          onClick={() => toggleDropdown("gameList")}
                          className="wui-side-menu-item"
                        >
                          <p>
                            <IoDocumentTextOutline className="icons" />
                            <span> Pages Setting</span>
                          </p>
                          <span> {dropdownVisible.gameList ? "▲" : "▼"}</span>
                        </a>

                        {dropdownVisible.gameList && (
                          <ul className="dropdown-content">
                            <li>
                              <NavLink
                                exact
                                to="/about-page"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> About</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/privacy-policy"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Privacy-policy</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/refund-cancellation-policy"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Refund/Cancellation Policy</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/terms-condition"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Terms & Condition</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/tds-policy"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> TDS Policy</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/fair-play"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Fair Play</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/platform-commission"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Platform Commission</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/gst-policy"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> GST POlicy</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/responsible-gaming"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Responsible Gaming</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/game-rules"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Game Rules</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/deposit-rules"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Deposit Rules</span>
                              </NavLink>
                            </li>
                            <li>
                              <NavLink
                                exact
                                to="/withdrawal-rules"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Withdrawal Rules</span>
                              </NavLink>
                            </li>

                            <li>
                              <NavLink
                                exact
                                to="/refer-rules"
                                className="wui-side-menu-item"
                                activeClassName="active_link"
                              >
                                <FaLongArrowAltRight className="icons" />
                                <span> Refer Rules</span>
                              </NavLink>
                            </li>
                          </ul>
                        )}
                      </li>
                    )}
                  </>
                )} */}
              </ul>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
};

export default Sidebar;
