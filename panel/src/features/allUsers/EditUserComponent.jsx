import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import socket from '../../app/socket';
import Swal from 'sweetalert2';

const EditUserComponent = () => {
    const navigate = useNavigate();
    const { id } = useParams()

    const adminId = localStorage.getItem("userId")
    const [getUserDeatil, setGetUserDetail] = useState([])
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(20)
    const [query, setQuery] = useState('')
    const [userName, setUserName] = useState('')
    const [userphone, setUserPhone] = useState('')
    const [userEmail, setUserEmail] = useState('')
    const [walletBal, setWalletBal] = useState('')
    const [WithdrawAmt, setWithdrawAmt] = useState('')
    const [lastWithdrawalTime, setlastWithdrawalTime] = useState('')

    useEffect(() => {
        try {
            socket.emit("userDataById", { adminId, id });
        } catch (error) {
            console.error("Error :", error);
        }
    }, [adminId, id]);

    useEffect(() => {
        try {
            socket.on("setuserDataById", (res) => {
                setGetUserDetail(res.data);
            });
        } catch (error) {
            console.error("Error setting listener:", error);
        }
        return () => {
            socket.off("setuserDataById");
        };
    }, [socket]);

    useEffect(() => {
        if (getUserDeatil) {
            setUserName(getUserDeatil?.Name || '')
            setUserPhone(getUserDeatil?.Phone || '')
            setUserEmail(getUserDeatil?.Email || '')
            setWalletBal(getUserDeatil?.Wallet_balance || '')
            setWithdrawAmt(getUserDeatil?.withdrawAmount || '')
            setlastWithdrawalTime(getUserDeatil?.lastWitdrawl || '')
        }
    }, [getUserDeatil])




    // ===========update User Details==============
    const updateUser = (e) => {
        e.preventDefault()
        if (!userName) {
            Swal.fire({
                title: "Name field is required",
                icon: "error"
            });

        } else {
            const data = {
                Name: userName,
                Email: userEmail,
                Wallet_balance: walletBal,
                withdrawAmount: WithdrawAmt,
                lastWitdrawl: lastWithdrawalTime, id, adminId
            }

            socket.emit('updateUserByAdmin', data);
            socket.on('setupdateUserByAdmin', (res) => {
                if (res?.status == false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                } else {
                    if (res?.adminId === adminId) {
                        Swal.fire({
                            title: res?.msg,
                            icon: "success"
                        });
                    }

                    socket.emit("allUserList", { adminId, page, _limit, _q: query });
                    navigate("/all-users")

                }
            });
            return () => {
                socket.off("setupdateUserByAdmin");
            };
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
                                        <h2 className="mb-0">Edit {getUserDeatil?.Name} Details </h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <form onSubmit={updateUser}>
                            <div className='row'>
                                <div className='col-lg-6 col-md-6 col-sm-12 mb-4'>
                                    <div className="">
                                        <label className="form-label">Name</label>
                                        <input type="text" className="form-control" value={userName ?? getUserDeatil?.Name} onChange={(e) => setUserName(e.target.value)} />
                                    </div>
                                </div>
                                <div className='col-lg-6 col-md-6 col-sm-12 mb-4'>
                                    <div className="">
                                        <label className="form-label">Mobile No.</label>
                                        <input type="text" className="form-control" value={userphone ?? getUserDeatil?.Phone} onChange={(e) => setUserPhone(e.target.value)} readOnly />
                                    </div>
                                </div>
                                <div className='col-lg-6 col-md-6 col-sm-12 mb-4'>
                                    <div className="">
                                        <label className="form-label">Email</label>
                                        <input type="email" className="form-control"
                                            value={userEmail ?? getUserDeatil?.Email}
                                            onChange={(e) => setUserEmail(e.target.value)} />
                                    </div>
                                </div>
                                <div className='col-lg-6 col-md-6 col-sm-12 mb-4'>
                                    <div className="">
                                        <label className="form-label">Wallet Balance</label>
                                        <input type="text" className="form-control"
                                            value={walletBal ?? getUserDeatil?.Wallet_balance}
                                            onChange={(e) => setWalletBal(e.target.value)} />
                                    </div>
                                </div>
                                <div className='col-lg-6 col-md-6 col-sm-12 mb-4'>
                                    <div className="">
                                        <label className="form-label">Withdraw Amount</label>
                                        <input type="text" className="form-control"
                                            value={WithdrawAmt ?? getUserDeatil?.withdrawAmount}
                                            onChange={(e) => setWithdrawAmt(e.target.value)} />
                                    </div>
                                </div>
                                <div className='col-lg-6 col-md-6 col-sm-12 mb-4'>
                                    <div className="">
                                        <label className="form-label">Last Witdrawl Time</label>
                                        {/* <input type="text" className="form-control" value={lastWithdrawalTime ?? getUserDeatil?.lastWitdrawl} onChange={(e) => setlastWithdrawalTime(e.target.value)} /> */}

                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="WithdrwalTime"
                                                              value={(lastWithdrawalTime !== undefined ? (lastWithdrawalTime / 60000) : '') ?? (getUserDeatil?.lastWithdrawalTime !== undefined ? (getUserDeatil.lastWithdrawalTime / 60000) : '')}
                                                            onChange={(e) => {
                                                                const value = parseInt(e.target.value);
                                                                setlastWithdrawalTime(isNaN(value) ? 0 : value * 60000); // Convert minutes back to milliseconds, handle NaN by setting 0
                                                            }}
                                                     />
                                    </div>
                                </div>
                            </div>


                            <div className='mt-4'>
                                <button type="submit" className="btn btn-primary">Update Details</button>
                            </div>
                        </form>
                    </section>
                </div>
            </div>
        </>
    )
}

export default EditUserComponent
