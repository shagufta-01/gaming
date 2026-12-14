import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'


import Swal from 'sweetalert2';

const AllAgentsComponents = ({ socket, size }) => {
    const adminId = localStorage.getItem("userId")
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [allAgent, setAllAgent] = useState([])
    // console.log(allAgent,"allagent")
    const [agentStatus, setAgentStatus] = useState(true);
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(20)
    const [query, setQuery] = useState('')
    const [selectedAgentId, setSelectedAgentId] = useState(null);
    const [permissionStatus, setPermisiionStatus] = useState()

    // ========== MODEL FUNCTION =========

    const [show, setShow] = useState(false);

    const handleClose = () => setShow(false);
    const handleShow = (id, status) => {
        setShow(true); setSelectedAgentId(id);
        setPermisiionStatus(status)
    }



    //================= AGENT LIST SOCKET CALL =============
    useEffect(() => {
        socket.emit("allAgentList", { adminId, page, _limit, _q: query });
        return () => {
            socket.off("setallAgentList");
        };
    }, [adminId, page, _limit, query, size]);

    useEffect(() => {
        const handleSetAllAgentList = (res) => {

            if (res?.status === false) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            } else {
                setAllAgent(res.data);
            }
        };
        socket.on("setallAgentList", handleSetAllAgentList);

        return () => {
            socket.off("setallAgentList", handleSetAllAgentList);
        };
    }, [socket, size]);


    // =======  Patch Socket  Agent permisson ==========

    // const toggleAgentActive = (agentId) => {
    //     setAgentActiveMap(prevState => ({
    //         ...prevState,
    //         [agentId]: !prevState[agentId]
    //     }));
    // }

    const agentActivePermission = (id, permissionStatus) => {
        socket.emit('adminUpdateAgentPermission', { adminId, id, permissionStatus });

        const handleActiveAgentResponse = (res) => {
            if (res?.status === false) {
                Swal.fire({
                    title: res?.message,
                    icon: "error"
                });

            } else {
                Swal.fire({
                    title: res?.message,
                    icon: "success"
                });

                socket.emit("allAgentList", { adminId, page, _limit, _q: query });
            }
        };

        socket.on("setadminUpdateAgentPermission", handleActiveAgentResponse);

        return () => {
            socket.off("setadminUpdateAgentPermission", handleActiveAgentResponse);
        };
    }

    const grantPerm = (id, perm) => {
        if (perm.length === 0) {
            Swal.fire({
                title: "activate agent first",
                icon: "warning"
            });
        } else {
            navigate(`/permission/${id}`)
        }
    }



    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">All Agent</h2>
                                        <Link to="/add-new-agent">Add New</Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className="table-responsive">
                            {!allAgent || allAgent?.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Agent Id</th>
                                            <th scope="col">Agent Name</th>
                                            <th scope="col">Mobile No.</th>
                                            <th scope="col">OTP Mobile No.</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Activate/Deactivate</th>
                                            <th scope="col">Action</th>

                                        </tr>
                                    </thead>

                                    <tbody>
                                        {allAgent && allAgent.map((agent, index) => (
                                            <tr key={agent?._id}>
                                                <th scope="row">{index + 1}</th>
                                                <td>{agent?._id}</td>
                                                <td>{agent?.Name}</td>
                                                <td>{agent?.Phone}</td>
                                                <td>{agent?.otpMobile}</td>
                                                <td><span className={agent?.verified === 'verified' ? 'bg_green' : 'bg_red'}>{agent?.verified === 'verified' ? 'Online' : 'Offline'}</span></td>
                                                <td>
                                                    <div className="form-check form-switch"
                                                    // onClick={() => {
                                                    //     setSelectedAgentId(agent._id);
                                                    //     handleShow()
                                                    // }}
                                                    >
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            checked={agent?.Permissions.length > 0 ? true : false ?? agentStatus}
                                                            onChange={() => {
                                                                setAgentStatus(agent?.Permissions.length > 0 ? true : false)
                                                                handleShow(agent._id, agent?.Permissions.length > 0 ? false : true);
                                                            }}
                                                        />
                                                    </div>
                                                </td>
                                                <td className='table_action_btns'>
                                                    <Link onClick={() => grantPerm(agent?._id, agent?.Permissions)} to={agent?.Permissions.length === 0 ? '#' : `/permission/${agent?._id}`} className='bg_green'>Permissions</Link>
                                                    <Link to={`/agent-details/${agent?._id}`} className='bg_blue'> View</Link>
                                                    <Link to={`/edit-agent/${agent?._id}`} className='bg_dark_green'> Edit</Link>

                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </section>
                </div>


            </div>
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Agent Permission</Modal.Title>
                </Modal.Header>
                <Modal.Body>you are Sure , Modify this Agent!</Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => {
                        agentActivePermission(selectedAgentId, permissionStatus);
                        handleClose();
                    }}>
                        Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default AllAgentsComponents
