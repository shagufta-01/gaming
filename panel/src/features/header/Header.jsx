import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { getAdminProfile, logOutProfile } from './headerProfileApi'
import { fetchAdminFinish } from '../login/loginAPI.JS'
import toast from "react-hot-toast"
import { Link, useNavigate } from "react-router-dom"
import DarkTheme from '../../components/DarkTheme'
import { img_base_url } from '../../utils/commonApiService'


const Header = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [adminData, setAdminData] = useState()

    useEffect(() => {
        dispatch(getAdminProfile()).then((res) => {
            setAdminData(res?.payload?.data)
        })
    }, [fetchAdminFinish])


    // LogOut api Function
    const handleLogOut = () => {
        dispatch(logOutProfile()).then((res) => {
            if (res?.payload?.status) {
                localStorage.removeItem("access_token")
                toast.success(res?.payload?.msg)
                navigate("/")
            } else {
                toast.error(res?.payload?.msg)
            }
        })
    }

    return (
        <>

            <div className="wui-content-header">
                <div style={{ display: "flex" }}>
                    <Link to="/home" className="dashboard_heading">Dashboard</Link>
                </div>

                <div className='header_right_side'>
                    <div className='theme_btn'>
                        <DarkTheme />
                    </div>
                    <div className="profile">
                        {/* <img src={`${adminData?.avatar}`} alt="" /> */}

                        <img src={`${img_base_url}${adminData?.avatar?.replace('undefined/', '')}`} alt="" />

                        <div className="dropdown">
                            <button className="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown"
                                aria-expanded="false">
                                {adminData?.Name}
                            </button>
                            <ul className="dropdown-menu">
                                <li className="dropdown-item">
                                    Name : {adminData?.Name}
                                </li>
                                <li className="dropdown-item">
                                    Phone:  {adminData?.Phone}
                                </li>
                                <li>
                                    <button className="dropdown-item" onClick={handleLogOut}>Log Out</button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Header
