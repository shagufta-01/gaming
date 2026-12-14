import React, { useEffect } from 'react'
import { useState } from "react";
import { FaCheckDouble } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";

const CustomPopup = (props) => {
    // const [showPopup, setShowPopup] = useState(false);
    const [hide, setHide] = useState(false);

    const closePopup = () => {
        props.setShowPopup(false);
        setHide(true);
    };
    useEffect(() => {
        setTimeout(() => {
            props?.setShowPopup(false);
            setHide(true);
        }, 1500);
    }, [props.msg])
    return (
        <>
            <div className={`custom-popup ${hide ? 'hide' : 'show'}`}>
                <div className='custom_popup_icon_div'>
                    {props?.successState ? <FaCheckDouble className='icon' /> : <IoClose className='icon' />}
                </div>
                <p>{props?.msg}</p>
                <button onClick={closePopup} className='custom_popup_close'>X</button>
            </div>
        </>
    )
}

export default CustomPopup
