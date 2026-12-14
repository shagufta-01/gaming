import React, { useEffect, useState } from 'react'
import socket from "../../app/socket"

const AllAdminsComponents = ({socket,size}) => {
    const id = localStorage.getItem("userId")
    const [allAdmins, setAllAdmins] = useState([])

    useEffect(() => {
        socket.emit("adminList", id)
    }, [size])
    useEffect(() => {
        socket.on("setAdminList", (res) => {
            setAllAdmins(res.data)
        })
    }, [socket,size])

 return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">All Admins</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className="table-responsive">
                            <table className="common_table">
                                <thead>
                                    <tr>
                                        <th scope="col">#</th>
                                        <th scope="col">Admin Id</th>
                                        <th scope="col">Admin Name</th>
                                        <th scope="col">Mobile No.</th>
                                        <th scope="col">Status</th>

                                    </tr>
                                </thead>
                                <tbody>
                                    {allAdmins && allAdmins.map((admin, index) => (
                                        <tr key={admin.id}>
                                            <th scope="row">{index + 1}</th>
                                            <td>{admin.id}</td>
                                            <td>{admin.Name}</td>
                                            <td>{admin.Phone}</td>
                                            <td>
                                                <span className={admin.verified === 'verified' ? 'bg_green' : 'bg_red'}>{admin.verified === 'verified' ? 'verified' : 'unverified'}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default AllAdminsComponents
