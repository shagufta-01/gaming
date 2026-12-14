import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const Protected = (props) => {
    const[settingData,setSettingData]=useState()
    const { Component, socket, } = props
    const navigate = useNavigate();
    const location = useLocation();
    let Auth = localStorage.getItem('access_token');

    // useEffect(()=>{
    //     socket.emit('settingList')
    // },[])
    // useEffect(()=>{
    //     socket.on('setSettingList',(res)=>{
    //         setSettingData(res?.data[0])
    //     })
    // },[socket])
    useEffect(() => {
        if (!Auth) {
            navigate(`/login${location.search}`)
        }
        if (Auth && (location.pathname === "/login")) {
            navigate("/home");
        }
        if(Auth && location.pathname === "/"){
            navigate('/home')
        }
        // if(Auth && location.pathname === '/withdraw-options' && !settingData?.isWithdrawal){
        //     navigate('/wallet')
        // }
    }, [Auth, location.pathname, navigate])
   
    return (
        <div>
            <Component {...props} />
        </div>
    )
}

export default Protected