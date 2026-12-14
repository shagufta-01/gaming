import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchAdminRegister } from './newAdminAPI'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'

const AddNewAdminComponent = () => {
    const dispatch = useDispatch()
    const adminId = localStorage.getItem("userId")
    const navigate = useNavigate();
    const [Name, setName] = useState("")
    const [Password, setPassword] = useState("")
    const [Phone, setPhone] = useState("")
    const [user_type, setUser_type] = useState("Agent")
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(10)
    const [query, setQuery] = useState('')


    const handleRegister = (e) => {
        e.preventDefault();
        if (!Phone) {
            Swal.fire({
                title: "Please Enter Phone Number",
                icon: "error"
            });
        } else if (Phone.length !== 10) {

            Swal.fire({
                title: "Please Enter Valid Phone Number",
                icon: "error"
            });
        } else {
            const dataToSend = {
                Name,
                Password,
                Phone,
                user_type
            }
            dispatch(fetchAdminRegister(dataToSend)).then((res) => {
                if (res.payload.status) {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "success"
                    });
                    navigate('/all-agents')
                    socket.on("setallAgentList", { adminId, page, _limit, _q: query })
                } else {
                    Swal.fire({
                        title: res?.payload?.msg || 'Error: Unable to fetch data',
                        icon: "error"
                    });
                }
            }).catch((err) => {
                Swal.fire({
                    title: res?.payload?.msg || 'Error: Unable to fetch data',
                    icon: "error"
                });
            });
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
                                        <h2 className="mb-0">Add New Agent</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='row'>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Name</label>
                                    <input type="text" className="form-control" value={Name} onChange={(e) => setName(e.target.value)} />
                                </div>
                            </div>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Mobile Number</label>
                                    <input type="phone" className="form-control" value={Phone} onChange={(e) => setPhone(e.target.value)} />
                                </div>
                            </div>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Set Password</label>
                                    <input type="password" className="form-control" value={Password} onChange={(e) => setPassword(e.target.value)} />
                                </div>
                            </div>

                        </div>

                        <div className='mt-4'>
                            <button type="button" className="btn btn-primary" onClick={handleRegister}>Submit</button>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default AddNewAdminComponent
