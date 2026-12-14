import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link, useParams } from 'react-router-dom'
import toast from "react-hot-toast";
import { MdOutlineRemoveRedEye, MdBlockFlipped, MdNotificationsNone } from "react-icons/md";
import { FaUserEdit, FaRegCheckCircle, FaPlus, FaMinus } from "react-icons/fa";
import Swal from 'sweetalert2';

const NewUsersComponent = ({ socket, size, permissions }) => {
    const adminId = localStorage.getItem("userId")
    const [blockReason, setBlockReason] = useState('')
    const [userToBlockId, setUserToBlockId] = useState(null);
    const [show, setShow] = useState(false);
    const [showUnblocked, setShowUnblocked] = useState(false);
    const [isLoading, setIsLoading] = useState(false)

    const [userProfile, setUserProfile] = useState([])
    const [userLudoStatus, setUserLudoStatus] = useState({});
    const [userLudoPerId, setUserLudoPerId] = useState(null);
    const [permissionStatus, setPermissionStatus] = useState();
    const [showLudoOnOff, setShowLudoOnOff] = useState(false);
    // console.log(userLudoStatus,"ll")


    // console.log(filterselectedValue,"filterselectedValue")
    // ========= Socket hooks ===========
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(50)
    const [query, setQuery] = useState('')
    const [allUsers, setAllUsers] = useState([])
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [filterselectedValue, setFilterSelectedValue] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()


    //  ======= SOCKET CALL =============
    useEffect(() => {
        socket.emit('getUserProfile', adminId)
    }, [size])
    useEffect(() => {
        socket.on('setUserProfile', (res) => {
            setUserProfile(res.data)
        });
    }, [adminId, socket, size]);


    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };


    const handleFilterSelect = (event) => {
        setFilterSelectedValue(event.target.value);
        setPage(1);
    };




    useEffect(() => {
        setIsLoading(true)
        try {
            socket.emit("newAllUserList", { adminId, page, _limit, _q: searchInput, searchValue: filterselectedValue });

        } catch (error) {
            console.error("Error emitting allUserList:", error);

        }
    }, [adminId, page, _limit, size, searchInput, filterselectedValue]);



    useEffect(() => {
        const handleSetAllUserList = (res) => {
            if (page === 1) {
                setFilteredUsers(res.data);
                setAllUsers(res.data);
            } else {
                setFilteredUsers((prevData) => [...prevData, ...res.data]);
                setAllUsers((prevData) => [...prevData, ...res.data]);
            }
            setTotalEntries(res.totalEntries);
            setIsLoading(false);
            setHasMore(res.data.length === _limit)
        };

        socket.on("setnewAllUserList", handleSetAllUserList);

        return () => {
            socket.off("setnewAllUserList", handleSetAllUserList);
        };
    }, [page, _limit, filterselectedValue]);


    // =========== OTHER FUNCTIONS ===========
    const handleClose = () => {
        setShow(false)
        setShowUnblocked(false)
        setBlockReason("")
        setShowLudoOnOff(false)
        setUserLudoPerId(null);
        setNewStatus(null);

    };
    const handleShow = (id) => {
        setShow(true)
        setUserToBlockId(id);
    };

    const handleShowUnblocked = (id) => {
        setShowUnblocked(true)
        setUserToBlockId(id);
    };


    // =======User block API==========
    const userBlockApi = (id) => {
        let data = {

            id, adminId, userStatus: "unblock", reason: blockReason
        }
        if (!blockReason || blockReason.trim() === "") {
            Swal.fire({
                title: "Please Write Reason.... !!",
                icon: "error"
            });
        } else {
            socket.emit('blockAndUnblockUserByAdmin', data);

            socket.on("setblockAndUnblockUserByAdmin", (res) => {
                if (res?.status == false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                } else {
                    socket.emit("allUserList", { adminId, page, _limit, _q: query });
                    setAllUsers([])
                    setFilteredUsers([])
                    Swal.fire({
                        title: res?.msg,
                        icon: "success"
                    });

                }
            });

            handleClose();
            setBlockReason("");
        }

    }

    // =======User Unblock API==========

    const userUnblock = (id) => {
        let data = {

            id, adminId, userStatus: "block", reason: blockReason
        }
        if (!blockReason || blockReason.trim() === "") {
            Swal.fire({
                title: "Please Write Reason.... !!",
                icon: "error"
            });
        } else {
            socket.emit('blockAndUnblockUserByAdmin', data);
            socket.on("setblockAndUnblockUserByAdmin", (res) => {
                if (res?.status == false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                } else {

                    socket.emit("allUserList", { adminId, page, _limit, _q: query });
                    setAllUsers([])
                    setFilteredUsers([])
                    Swal.fire({
                        title: res?.msg,
                        icon: "success"
                    });
                }
            });

            handleClose();
            setBlockReason("");
            return () => {
                socket.off("setblockAndUnblockUserByAdmin");
            };
        }


    }
    useEffect(() => {
        return () => {
            socket.off("setblockAndUnblockUserByAdmin");
        };
    }, []);

    // =============Filter conditions===========

    useEffect(() => {
        const filteredUserss = allUsers?.filter(user => {
            const { Name, Phone, _id } = user;
            const phoneString = Phone ? Phone.toString() : '';
            const userIdString = _id ? _id.toString() : '';

            return (
                Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
                phoneString.toLowerCase().includes(searchInput.toLowerCase()) ||
                userIdString.toLowerCase().includes(searchInput.toLowerCase())
            );
        });
        setHasMore(filteredUserss.length < _limit ? false : true)
        setFilteredUsers(filteredUserss);
    }, [searchInput, allUsers]);

    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
            setPage(1);
        }, 300);
    }

    const userGroups = filteredUsers.reduce((groups, user) => {
        const userId = user._id;
        if (!groups[userId] || user.updatedAt > groups[userId].updatedAt) {
            groups[userId] = user;
        }
        return groups;
    }, {});

    const uniqueUsers = Object.values(userGroups);

    uniqueUsers.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));



    const handleShowLudoOnOff = (id, status) => {
        setUserLudoPerId(id);
        setPermissionStatus(status);
        setShowLudoOnOff(true);
    };



    const userLudoPermission = (id) => {
        socket.emit('gamesPermission', { adminId, id, gameStatus: permissionStatus });

        const handlePermissionLudo = (res) => {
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
                socket.emit("allUserList", { adminId, page, _limit, _q: searchInput, searchValue: filterselectedValue });

            }
            handleClose();
        };

        socket.on("setgamesPermission", handlePermissionLudo);

        return () => {
            socket.off("setgamesPermission", handlePermissionLudo);
        };
    };

    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">New Users</h2>
                                        <div className='d-flex'>
                                            <div style={{ marginRight: "10px" }}>
                                                <select className="form-select" value={filterselectedValue} onChange={handleFilterSelect}>
                                                    <option value="" selected>Select menu</option>
                                                    <option value="block">Block</option>
                                                    <option value="unblock">Unblock</option>
                                                    <option value="hold_balance">Hold</option>
                                                    <option value="mismatchValue">Miss Match</option>
                                                    <option value="unverified">Unverified</option>
                                                    <option value="verified">Verified</option>
                                                </select>
                                            </div>
                                            <div className='search_main_div'>
                                                <div className='form-group'>
                                                    <input type="text" className='form-control' placeholder='Search' onChange={(e) => handleSearchChange(e)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className="table-responsive">
                            {!filteredUsers || filteredUsers.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Game Control</th>
                                            <th scope="col">User Id</th>
                                            <th scope="col">User Name</th>
                                            <th scope="col">Mobile</th>
                                            <th scope="col">Balance</th>
                                            <th scope="col">Miss Match</th>
                                            <th scope="col">Game Hold</th>
                                            <th scope="col">Reffered By</th>
                                            <th scope="col">Verified</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {uniqueUsers.filter(user => user.user_type === "User").map((user, index) => {
                                            // Function to mask phone number
                                            const maskPhoneNumber = (phone) => {
                                                phone = String(phone);
                                                if (!phone || phone.length < 2) {
                                                    return phone;
                                                }
                                                const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
                                                return replaced;
                                            };

                                            return (
                                                <tr key={index}>
                                                    <th scope="row">{index + 1}</th>
                                                    <td> <div className="form-check form-switch tooltips">
                                                        <span class="tooltiptexts">Ludo On / Off</span>
                                                        {/* <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            onClick={() => handleShowLudoOnOff(user?._id, user?.isLudoKing)}
                                                            checked={user?.isLudoKing}
                                                        /> */}
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            checked={user?.games?.length > 0 ? true : false ?? userLudoStatus}
                                                            onChange={() => {
                                                                setUserLudoStatus(user?.games?.length > 0 ? true : false)
                                                                handleShowLudoOnOff(user._id, user?.games?.length > 0 ? false : true);
                                                            }}
                                                        />
                                                        {/* <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            onClick={() => handleShowLudoOnOff(user._id, userLudoStatus[user._id])}
                                                            checked={userLudoStatus[user._id] || false}
                                                        /> */}
                                                    </div></td>

                                                    <td>{user?._id}</td>
                                                    <td><Link to={`/user-details/${user?._id}`}>{user?.Name}</Link></td>
                                                    {permissions?.userMobile ? (
                                                        <td>{user?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(user?.Phone)}</td>
                                                    )
                                                    }
                                                    <td>₹ {user?.Wallet_balance}</td>
                                                    <td>{user?.mismatchValue ? user?.mismatchValue : "-"}</td>
                                                    <td>₹ {user?.hold_balance}</td>
                                                    <td>{user?.Referred_By ? user?.Referred_By : "-"}</td>
                                                    <td>
                                                        <span className={user.verified === 'verified' ? 'color_blue' : 'color_red'}>
                                                            {user.verified === 'verified' ? 'Verified' : 'Unverified'}
                                                        </span>
                                                    </td>
                                                    <td className='table_action_btns'>
                                                        {permissions?.addBonus && <Link to={`/bonus-detail/${user._id}`} className='bg_green tooltips'>
                                                            <span class="tooltiptexts">Add Bonus</span>   <FaPlus className="icon" />
                                                        </Link>}
                                                        {permissions?.addPenalty && <Link to={`/penalty-detail/${user._id}`} className='bg_green tooltips'>
                                                            <span class="tooltiptexts">Add penalty</span>
                                                            <FaMinus className="icon" />
                                                        </Link>}


                                                        {user.userStatus === "block" ?
                                                            <button to="#" className=" bg_red tooltips" onClick={() => handleShow(user?._id)}>
                                                                <span class="tooltiptexts">unblock</span>
                                                                <MdBlockFlipped className='icon' />
                                                            </button>
                                                            :
                                                            <button to="#" className="bg_green tooltips" onClick={() => handleShowUnblocked(user?._id)}>
                                                                <span class="tooltiptexts">Block</span>
                                                                <FaRegCheckCircle className='icon' />
                                                            </button>
                                                        }
                                                        {userProfile?.user_type === "Admin" &&
                                                            <Link to={`/edit-user/${user._id}`} className='bg_green tooltips'>
                                                                <span class="tooltiptexts">User Edit</span>
                                                                <FaUserEdit className="icon " />
                                                            </Link>
                                                        }
                                                        <Link to={`/notification/${user._id}`} className='bg_dark_green tooltips'>
                                                            <span class="tooltiptexts">Send Notification</span>
                                                            <MdNotificationsNone className="icon" />
                                                        </Link>
                                                        <Link to={`/user-details/${user._id}`} className='bg_dark_green tooltips'>
                                                            <span class="tooltiptexts">View User</span>
                                                            <MdOutlineRemoveRedEye className="icon" />
                                                        </Link>

                                                    </td>
                                                </tr>
                                            );
                                        })}

                                    </tbody>
                                </table>
                            )}
                        </div>
                        {hasMore && !isLoading && uniqueUsers.length < totalEntries && (
                            <div className="text-center">
                                <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
                            </div>
                        )}
                    </section>

                </div>
            </div>

            {/* user blocked modal */}
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to unblock the user?</h5></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="form-group">
                        <label className="form-label">Enter reason</label>
                        <textarea cols="50" rows="3" required
                            className="form-control"
                            value={blockReason}
                            onChange={(e) => setBlockReason(e.target.value)}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userBlockApi(userToBlockId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>


            {/* user unblocked modal */}
            <Modal show={showUnblocked} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to block the user?</h5></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="form-group">
                        <label className="form-label">Enter reason</label>
                        <textarea cols="50" rows="3"
                            className="form-control"
                            value={blockReason}
                            required
                            onChange={(e) => setBlockReason(e.target.value)}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userUnblock(userToBlockId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>



            {/* ludo on/off modal */}
            <Modal show={showLudoOnOff} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to give permission of ludo to this user?</h5>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userLudoPermission(userLudoPerId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default NewUsersComponent
