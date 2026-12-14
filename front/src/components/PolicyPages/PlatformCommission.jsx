import React, { useEffect, useState } from 'react'

const PlatformCommission = ({ socket, liveSize }) => {
    const adminId = localStorage.getItem('udata');
    const [data, setData] = useState([])
    useEffect(() => {
        socket.emit("updatePageSetting", { adminId })

    }, [adminId, liveSize])

    useEffect(() => {
        socket.on("setupdatePageSetting", (res) => {
            setData(res?.data)
        });
        return () => {
            socket.off("setupdatePageSetting");
        };
    }, [adminId, socket, liveSize])

    return (
        <>
            <div className='landing_page_main other_page_main policy_pages'>
                <div className='page_heading_div'>
                    <h2 className='mb-3'>{data?.platformPageTitle}</h2>
                </div>

                <p className='small_para'
                    dangerouslySetInnerHTML={{
                        __html: data?.platformPageDesc,
                    }}
                />

            </div>
        </>
    )
}

export default PlatformCommission
