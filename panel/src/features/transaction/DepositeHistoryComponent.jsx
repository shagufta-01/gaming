import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import ReactPaginate from "react-paginate";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Swal from "sweetalert2";
import { useDispatch } from "react-redux";
import { checkImbStatusApi, failedUTRBonus } from "./transactionAPI";

const DepositeHistoryComponent = ({ socket, size, permissions }) => {
  const id = localStorage.getItem("userId");
  const adminId = localStorage.getItem("userId");
  const dispatch = useDispatch();

  const [searchInput, setSearchInput] = useState("");
  const [filteredDeposite, setFilterDeposit] = useState([]);
  const [depositHistory, setDepositHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [_limit, setLimit] = useState(100);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userID, setUserID] = useState("");
  const [failedUtrData, setFailedUtrData] = useState({});
  const [filterselectedValue, setFilterSelectedValue] = useState("");

  const [show, setShow] = useState(false);

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [bonusAmount, setBonusAmount] = useState();
  const [addReasone, setAddReasone] = useState("");
  //=================SOCKET CALL =============
  useEffect(() => {
    setIsLoading(true);
    socket.emit("allDepositeHistory", {
      id,
      page: currentPage + 1,
      _limit,
      _q: searchInput,
      status: filterselectedValue,
    });
  }, [
    id,
    page,
    _limit,
    query,
    size,
    currentPage,
    searchInput,
    filterselectedValue,
  ]);
  useEffect(() => {
    socket.on("setallDepositeHistory", (res) => {
      setDepositHistory(res.data); // Append new data
      setIsLoading(false);
      setTotalPages(res?.totalPages || 1);
    });
  }, [socket, size]);

  let timed;
  const handleSearchChange = (e) => {
    clearTimeout(timed);
    const val = e.target.value;
    timed = setTimeout(() => {
      setSearchInput(val);
    }, 400);
  };

  const maskPhoneNumber = (phone) => {
    phone = String(phone);
    if (!phone || phone.length < 2) {
      return phone;
    }
    const replaced =
      phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, "*");
    return replaced;
  };
  const handlePageChange = ({ selected }) => {
    setCurrentPage(selected);
  };

  // const handleShow = (history) => {
  //     setShow(true)
  //     setFailedUtrData({ txn_id: history?._id, utr_number: addReasone, user_id: history?.User_id, bonus_gatway: "BINGPAY" });
  // };



const handleShow = (history) => {
  const requestData = {
    order_id: history?.order_id,
  };

  dispatch(checkImbStatusApi(requestData))
    .then((res) => {
      if (res.payload?.success) {
        Swal.fire({
          title: "Success",
          text: res.payload?.message,
          icon: "success",
        });
        console.log(res.payload?.message);
      } else {
        Swal.fire({
          title: "Error",
          text: res.payload?.message,
          icon: "error",
        });
      }
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({
        title: "Internal Error",
        text: "Failed to check transaction status. Please try again later.",
        icon: "error",
      });
    });
};


  const handleClose = () => {
    setShow(false);
  };

  const addBonusUpdate = (e) => {
    e.preventDefault();
    if (bonusAmount === 0 || bonusAmount === "" || addReasone.trim() === "") {
      Swal.fire({
        title: "Please fill in all required fields",
        icon: "error",
      });
    } else {
      socket.emit("addBonusByAdmin", {
        reason: addReasone,
        bonus: bonusAmount,
        id: userID,
        adminId,
      });

      const handleAddBonusResponse = (res) => {
        if (res?.status === false) {
          Swal.fire({
            title: res?.msg,
            icon: "error",
          });
        } else {
          Swal.fire({
            title: res?.msg,
            icon: "success",
          });
          handleClose();
        }
      };
      socket.on("setaddBonusByAdmin", handleAddBonusResponse);

      return () => {
        socket.off("setaddBonusByAdmin", handleAddBonusResponse);
      };
    }
  };

  const failedUTR = () => {
    const data = { ...failedUtrData, utr_number: addReasone };
    dispatch(failedUTRBonus(data))
      .then((res) => {
        if (res?.payload?.status) {
          Swal.fire({
            title: res?.payload?.msg,
            icon: "success",
          });
          socket.emit("addBonusByAdmin", {
            reason: addReasone,
            bonus: bonusAmount,
            id: failedUtrData?.user_id,
            adminId,
            bonus_gatway: failedUtrData?.bonus_gatway,
          });
          socket.emit("allDepositeHistory", {
            id,
            page: currentPage + 1,
            _limit,
            _q: searchInput,
          });
          handleClose();
          setShow(false);
        } else {
          Swal.fire({
            title: res?.payload?.msg,
            icon: "error",
          });
        }
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const handleFilterSelect = (event) => {
    setFilterSelectedValue(event.target.value);
    setPage(1);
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
                    <h2 className="mb-0">Deposit History</h2>
                    <div className="d-flex">
                      <div style={{ marginRight: "10px" }}>
                        <select
                          className="form-select"
                          value={filterselectedValue}
                          onChange={handleFilterSelect}
                        >
                          <option value="" selected>
                            Select menu
                          </option>
                          <option value="pending">Pending</option>
                          <option value="success">Success</option>
                          <option value="failed">Failed</option>
                        </select>
                      </div>
                      <div className="search_main_div">
                        <div className="form-group">
                          <input
                            type="text"
                            placeholder="Search"
                            className="form-control"
                            onChange={(e) => handleSearchChange(e)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <section>
            <div class="table-responsive">
              {isLoading ? (
                <div className="no_data_found">
                  <p>Loading...</p>
                </div>
              ) : !depositHistory || depositHistory.length === 0 ? (
                <div className="no_data_found">
                  <p>No data found</p>
                </div>
              ) : (
                <table class="common_table">
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Id</th>
                      <th scope="col">Order Id</th>
                      <th scope="col">Mobile</th>
                      <th scope="col">User Name</th>
                      <th scope="col">Ref Order ID</th>
                      <th scope="col">Amount</th>
                      <th scope="col">GST TAX</th>
                      <th scope="col">Status</th>
                      <th scope="col">Date</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {depositHistory &&
                      depositHistory
                        .filter((user) => user.payment_gatway !== "MANNUAL")
                        .map((history, index) => (
                          <tr key={index}>
                            <th scope="row">
                              {currentPage * _limit + index + 1}
                            </th>
                            <td>{history?._id}</td>
                            <td>
                              {" "}
                              <span className="color_blue">
                                {" "}
                                {history?.order_id ? history?.order_id : "-"}
                              </span>
                            </td>
                            <td>
                              {permissions?.userMobile ? (
                                <td>{history?.Phone}</td>
                              ) : (
                                <td>{maskPhoneNumber(history?.Phone)}</td>
                              )}
                            </td>

                            <td style={{ textTransform: "capitalize" }}>
                              {" "}
                              <Link to={`/user-details/${history?.User_id}`}>
                                {" "}
                                {history?.Name ? history?.Name : "-"}
                              </Link>
                            </td>
                            <td>
                              {" "}
                              <span className="color_blue">
                                {" "}
                                {history?.referenceId
                                  ? history?.referenceId
                                  : "-"}
                              </span>
                            </td>
                            <td>₹ {history?.amount}</td>
                            <td>
                              {" "}
                              {history?.gstAmount
                                ? `₹ ${history?.gstAmount}`
                                : "-"}
                            </td>

                            <td>
                              <span
                                className={`${
                                  history?.status === "success"
                                    ? "bg_green"
                                    : history?.status === "pending"
                                    ? "bg_blue"
                                    : history?.status === "conflict" ||
                                      history?.status === "cancelled" ||
                                      history?.status === "failed"
                                    ? "bg_red"
                                    : "color_blue"
                                }`}
                              >
                                {history?.status}
                              </span>
                            </td>

                            <td style={{ minWidth: "110px" }}>
                              {" "}
                              {dayjs(history?.createdAt).format(
                                "hh:mm a, MMM DD, YYYY"
                              )}
                            </td>
                            <td className="table_action_btns">
                              {" "}
                              <Link
                                to={`/deposit-invoice/${history?._id}`}
                                className="bg_green"
                              >
                                View
                              </Link>
                              {/* {console.log(history,"hisggg    ")} */}
                              <button
                                className=" bg_red"
                                onClick={() => handleShow(history)}
                              >
                                Check
                              </button>
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              )}
            </div>

            <ReactPaginate
              previousLabel={"Prev"}
              nextLabel={"Next"}
              breakLabel={"..."}
              breakClassName={"break-me"}
              pageCount={totalPages}
              marginPagesDisplayed={2}
              pageRangeDisplayed={5}
              onPageChange={handlePageChange}
              containerClassName={"pagination"}
              subContainerClassName={"pages pagination"}
              activeClassName={"active"}
              previousClassName={currentPage === 0 ? "disabled" : ""}
              nextClassName={currentPage === totalPages - 1 ? "disabled" : ""}
            />
          </section>
        </div>
      </div>

      {/* user blocked modal */}
      <Modal
        show={show}
        onHide={handleClose}
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Add Bonus</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form>
            <div className="form-group mb-3">
              <label className="form-label">Enter Bonus Amount</label>
              <input
                type="number"
                className="form-control"
                onChange={(e) => setBonusAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Enter UTR</label>
              <input
                type="text"
                className="form-control"
                required
                onChange={(e) => setAddReasone(e.target.value)}
              />
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button
            variant="primary"
            type="submit"
            onClick={() => failedUTR(history)}
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default DepositeHistoryComponent;

// import React, { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import dayjs from 'dayjs';

// const DepositeHistoryComponent = ({ socket, size, permissions }) => {
//     const id = localStorage.getItem("userId")
//     const [searchInput, setSearchInput] = useState('');
//     const [filteredDeposite, setFilterDeposit] = useState([])
//     const [depositHistory, setDepositHistory] = useState([])
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(50)
//     const [query, setQuery] = useState('')
//     const [isLoading, setIsLoading] = useState(false);
//     const [hasMore, setHasMore] = useState(true)

//     //=================SOCKET CALL =============
//     useEffect(() => {
//         setIsLoading(true)
//         socket.emit("allDepositeHistory", { id, page, _limit, _q: query })
//     }, [id, page, _limit, query, size])
//     useEffect(() => {
//         socket.on("setallDepositeHistory", (res) => {
//             setDepositHistory((prevHistory) => [...prevHistory, ...res.data]); // Append new data
//             setIsLoading(false);
//             setHasMore(res.data.length === _limit);
//         })
//     }, [socket, size])

//     // ========= FILTER DATA ================/
//     useEffect(() => {
//         const filteredUsers = depositHistory?.filter(user => {
//             const { Name, Phone, _id } = user?.User_id || {}
//             const phoneString = Phone ? Phone.toString() : '';
//             const userIdString = _id ? _id.toString() : '';

//             return (
//                 Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
//                 phoneString.toLowerCase().includes(searchInput.toLowerCase()) ||
//                 userIdString.toLowerCase().includes(searchInput.toLowerCase())
//             );
//         });

//         setFilterDeposit(filteredUsers);
//     }, [searchInput, depositHistory]);

//     let timed
//     const handleSearchChange = (e) => {
//         clearTimeout(timed);
//         const val = e.target.value;
//         timed = setTimeout(() => {
//             setSearchInput(val);
//         }, 400);
//     }

//     const loadMore = () => {
//         setPage(prevPage => prevPage + 1);
//     };

//     const uniqueDeposits = Array.from(new Set(filteredDeposite.map(a => a._id)))
//         .map(id => {
//             return filteredDeposite.find(a => a._id === id);
//         });

//     const maskPhoneNumber = (phone) => {
//         phone = String(phone);
//         if (!phone || phone.length < 2) {
//             return phone;
//         }
//         const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
//         return replaced;
//     };

//     return (
//         <>
//             <div className="main_content">
//                 <div className="container-fluid">
//                     <div className="page-header">
//                         <div className="page-block">
//                             <div className="row align-items-center">
//                                 <div className="col-md-12">
//                                     <div className="page-header-title">
//                                         <h2 className="mb-0">Deposit History</h2>
//                                         <div className='search_main_div'>
//                                             <label className="form-label">Search</label>
//                                             <div className='form-group'>
//                                                 <input type="text" className='form-control' onChange={(e) => handleSearchChange(e)} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                     <section>
//                         <div class="table-responsive">
//                             {isLoading ? (
//                                 <div className='no_data_found'>
//                                     <p>Loading...</p>
//                                 </div>
//                             ) : !filteredDeposite || filteredDeposite.length === 0 ? (
//                                 <div className='no_data_found'>
//                                     <p>No data found</p>
//                                 </div>
//                             ) : (
//                                 <table class="common_table">
//                                     <thead>
//                                         <tr>
//                                             <th scope="col">#</th>
//                                             <th scope="col">Id</th>
//                                             <th scope="col">Order Id</th>
//                                             <th scope="col">Mobile</th>
//                                             <th scope="col">User Name</th>
//                                             <th scope="col">Ref Order ID</th>
//                                             <th scope="col">Amount</th>
//                                             <th scope="col">Status</th>
//                                             <th scope="col">Date</th>
//                                             <th scope="col">Action</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {uniqueDeposits && uniqueDeposits.filter(user => user.payment_gatway !== "MANNUAL").map((history, index) => (

//                                             <tr>
//                                                 <th scope="row">{index + 1}</th>
//                                                 <td>{history?._id}</td>
//                                                 <td> <span className='color_blue'> {history?.order_id ? history?.order_id : "-"}</span></td>
//                                                 {/* <td>{history?.User_id?.Phone ? history?.User_id?.Phone : "-"}</td> */}
//                                                 <td>
//                                                     {permissions?.userMobile ? (
//                                                         <td>{history?.User_id?.Phone}</td>
//                                                     ) : (
//                                                         <td>{maskPhoneNumber(history?.User_id?.Phone)}</td>
//                                                     )}
//                                                 </td>

//                                                 <td style={{ textTransform: "capitalize" }}> <Link to={`/user-details/${history?.User_id?._id}`}> {history?.User_id?.Name ? history?.User_id?.Name : '-'}</Link></td>
//                                                 <td> <span className='color_blue'> {history?.referenceId ? history?.referenceId : "-"}</span></td>
//                                                 <td>₹ {history?.amount}</td>
//                                                 <td>
//                                                     <span className={`${history?.status === "success" ? 'bg_green' :
//                                                         history?.status === "pending" ? 'bg_blue' :
//                                                             history?.status === "conflict" || history?.status === "cancelled" || history?.status === "failed" ? 'bg_red' :
//                                                                 'color_blue'
//                                                         }`}>
//                                                         {history?.status}
//                                                     </span>
//                                                 </td>

//                                                 <td style={{ minWidth: "110px" }}>  {dayjs(history?.createdAt).format(
//                                                     'hh:mm a, MMM DD, YYYY'
//                                                 )}</td>
//                                                 <td> <Link to={`/deposit-invoice/${history?._id}`} className='bg_green'>View</Link> </td>
//                                             </tr>
//                                         ))}

//                                     </tbody>
//                                 </table>
//                             )}
//                         </div>

//                         {hasMore && !isLoading && (
//                             <div className="text-center">
//                                 <button className="btn btn-primary mt-3" onClick={loadMore}>Load More</button>
//                             </div>
//                         )}
//                     </section>
//                 </div>
//             </div>
//         </>
//     )
// }

// export default DepositeHistoryComponent
