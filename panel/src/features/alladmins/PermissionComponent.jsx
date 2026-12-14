import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from "react-redux"
import { useParams } from "react-router-dom"
import toast from "react-hot-toast"

const PermissionComponent = ({ socket, size }) => {
    const { agentId } = useParams()
    const adminId = localStorage.getItem('userId');
    const [dashboardStatus, setDashboardStatus] = useState({})

    const [agent, setAgent] = useState([])

    useEffect(() => {
        try {
            socket.emit('agentById', { adminId, agentId })
        } catch (error) {
            console.error('Error fetching :', error);
        }
    }, [size, adminId, agentId, socket])

    useEffect(() => {
        const handleSetAgentById = (res) => {
            setAgent(res)
            const statusMap = {};
            res.data.Permissions.forEach(perm => {
                statusMap[perm.id] = perm.Status;
            });
            setDashboardStatus(statusMap);
        };

        socket.on('setagentById', handleSetAgentById);
        return () => {
            socket.off('setagentById', handleSetAgentById);
        };
    }, [socket])

    const handleToggle = (e, id) => {
        const newStatus = { ...dashboardStatus, [id]: e.target.checked };
        setDashboardStatus(newStatus);
        updatePermission(id, e.target.checked);
    };

    const updatePermission = (id, Status) => {
        const updatedData = {
            id,
            Status,
            adminId
        };
        socket.emit('givePermissionToAgent', updatedData)
    };

    useEffect(() => {
        const handleSetGivePermissionToAgent = (res) => {
            setAgent(res);
        };

        socket.on('setgivePermissionToAgent', handleSetGivePermissionToAgent);
        return () => {
            socket.off('setgivePermissionToAgent', handleSetGivePermissionToAgent);
        };
    }, [socket])

    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Permissions</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='row'>
                            <div className=' col-lg-6 col-md-6 col-sm-12 players_details_card'>
                                <div className=''>
                                    <div className='user_details'>
                                        <table>
                                            <tbody>
                                                {agent?.data?.Permissions?.map((perm, index) => (
                                                    
                                                    <tr key={perm.id}>
                                                        <td>
                                                            <label className="form-check-label" htmlFor={`permission-${perm.id}`}>{perm.Permission.toUpperCase()}</label>
                                                        </td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id={`permission-${perm.id}`}
                                                                    checked={dashboardStatus[perm.id] || false}
                                                                    onChange={(e) => handleToggle(e, perm.id)}
                                                                />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default PermissionComponent;
