import moment from 'moment';
import React, { useEffect, useState } from 'react'

const NotificationComponent = ({ socket,liveUsers }) => {
    const userId = localStorage.getItem('udata');
    const [notification, setNotification] = useState()
    useEffect(() => {
        socket.emit('reciveNotification', userId)
    }, [userId,liveUsers])
    useEffect(() => {
        socket.on('setReciveNotification', (res) => {
            setNotification(res?.data)
        })
    }, [socket]);
    const formatDate = (timestamp) => {
        const date = moment(timestamp);

        const formattedDate = date.format('DD MMM YYYY');

        const formattedTime = date.format('hh:mm A');

        return { formattedDate, formattedTime };
    };
    return (
        <>
            <div className='landing_page_main other_page_main'>
                {/* <div className='pages_back_btn_div' onClick={()=>navigate(-1)}>
                    <Link to="#"><MdOutlineKeyboardBackspace /></Link>
                </div> */}
                {

                }
                <div className='page_heading_div'>
                    <h2 className='mb-3'>Notifications </h2>
                </div>
                {
                    notification && notification.length > 0 ?
                        notification?.map((res) => {
                            return <div key={res?._id} className='notification_main_div'>
                                <div className='niti_date'>
                                    <h3>{formatDate(res?.createdAt).formattedTime}</h3>
                                    <h3>{formatDate(res?.createdAt).formattedDate}</h3>
                                </div>
                                <div>
                                    <h2>{res?.title}</h2>
                                    <p>{res?.body}</p>
                                </div>
                            </div>
                        }) :
                        <div className='notification_main_div'>
                            <div className='niti_date'>
                                <h3></h3>
                                <h3></h3>
                            </div>
                            <div>
                                <div></div>
                                <p>You Have 0 Notifications</p>
                            </div>
                        </div>
                }
            </div>
        </>
    )
}

export default NotificationComponent
