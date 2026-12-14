// import React, { useEffect, useState } from 'react'
// import Button from 'react-bootstrap/Button';
// import Modal from 'react-bootstrap/Modal';
// import { Link, useParams } from 'react-router-dom'
// import toast from "react-hot-toast";
// import moment from "moment";
// import { MdOutlineRemoveRedEye, MdBlockFlipped, MdNotificationsNone } from "react-icons/md";
// import { FaUserEdit, FaRegCheckCircle, FaPlus, FaMinus } from "react-icons/fa";
// import Swal from 'sweetalert2';
// import { oldDataUrls } from './userDetailsApi';
// import { useDispatch } from 'react-redux';

// const OldUsersComponent = ({ socket, size, permissions }) => {
//     const adminId = localStorage.getItem("userId")
//     const dispatch = useDispatch()
//     const [isLoading, setIsLoading] = useState(false)
   
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(50)
//     const [query, setQuery] = useState('')
//     const [allUsers, setAllUsers] = useState([])
//     const [filteredUsers, setFilteredUsers] = useState([]);
//     const [filterselectedValue, setFilterSelectedValue] = useState('');
//     const [searchInput, setSearchInput] = useState('');
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()
  

//   useEffect(()=>{
//     dispatch(oldDataUrls()).then((res) => {
//         console.log(res,"res")
//         setAllUsers(res?.payload?.data)
//     })
//   },[dispatch])
  

//     // =============Filter conditions===========

//     useEffect(() => {
//         const filteredUserss = allUsers?.filter(user => {
//             const { Name, Phone, _id } = user;
//             const phoneString = Phone ? Phone.toString() : '';
//             const userIdString = _id ? _id.toString() : '';

//             return (
//                 Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
//                 phoneString.toLowerCase().includes(searchInput.toLowerCase()) ||
//                 userIdString.toLowerCase().includes(searchInput.toLowerCase())
//             );
//         });
//         setHasMore(filteredUserss.length < _limit ? false : true)
//         setFilteredUsers(filteredUserss);
//     }, [searchInput, allUsers]);

//     let timed
 

//     const userGroups = filteredUsers.reduce((groups, user) => {
//         const userId = user._id;
//         if (!groups[userId] || user.updatedAt > groups[userId].updatedAt) {
//             groups[userId] = user;
//         }
//         return groups;
//     }, {});

//     const uniqueUsers = Object.values(userGroups);

//     uniqueUsers.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));






//     return (
//         <>
//             <div className="main_content">
//                 <div className="container-fluid">
//                     <div className="page-header">
//                         <div className="page-block">
//                             <div className="row align-items-center">
//                                 <div className="col-md-12">
//                                     <div className="page-header-title">
//                                         <h2 className="mb-0">Old Users</h2>
                                      
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                     <section>
//                         <div className="table-responsive">
//                             {!filteredUsers || filteredUsers.length === 0 ? (
//                                 <div className='no_data_found'>
//                                     <p>No data found</p>
//                                 </div>
//                             ) : (
//                                 <table className="common_table">
//                                     <thead>
//                                         <tr>
//                                             <th scope="col">#</th>
//                                             {/* <th scope="col">Game Control</th> */}
//                                             <th scope="col">User Id</th>
//                                             <th scope="col">User Name</th>
//                                             <th scope="col">Mobile</th>
//                                             <th scope="col">Balance</th>
                                           
//                                         </tr>
//                                     </thead>
                                  
//                                      <tbody>
//           {uniqueUsers.map((user, index) => (
//             <tr key={user._id || index} className="text-center">
//               <td className="p-2 border">{index + 1}</td>
//               <td className="p-2 border">{user.Name}</td>
//               <td className="p-2 border">{user.Phone}</td>
//               <td className="p-2 border">{moment(user.updatedAt).format("DD-MM-YYYY hh:mm A")}</td>
//             </tr>
//           ))}
//         </tbody>
//                                 </table>
//                             )}
//                         </div>
//                         {hasMore && !isLoading && uniqueUsers.length < totalEntries && (
//                             <div className="text-center">
//                                 <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
//                             </div>
//                         )}
//                     </section>

//                 </div>
//             </div>
//         </>
//     )
// }

// export default OldUsersComponent


import React, { useEffect, useState } from 'react';
import moment from 'moment';
import ReactPaginate from 'react-paginate';
import { oldDataUrls } from './userDetailsApi';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';

const OldUsersComponent = ({permissions}) => {
  const dispatch = useDispatch();

  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0); // react-paginate is 0-based
  const [_limit] = useState(50);
  const [totalPages, setTotalPages] = useState(0);
  const [totalEntries, setTotalEntries] = useState(0);
  const [allUsers, setAllUsers] = useState([]);
  const [searchInput, setSearchInput] = useState('');

  // Fetch users
  useEffect(() => {
    setIsLoading(true);
    dispatch(oldDataUrls({ page: page + 1, limit: _limit }))
      .then((res) => {
        const data = res?.payload?.data || [];
        const total = res?.payload?.total || 0;

        setAllUsers(data);
        setTotalEntries(total);
        setTotalPages(Math.ceil(total / _limit));
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Error:', err);
        setIsLoading(false);
      });
  }, [dispatch, page, _limit]);

  // Filter
  const filteredUsers = allUsers.filter((user) => {
    const { Name, Phone, _id } = user;
    const phoneString = Phone ? Phone.toString() : '';
    const userIdString = _id ? _id.toString() : '';
    return (
      Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
      phoneString.includes(searchInput) ||
      userIdString.includes(searchInput)
    );
  });

  // Pagination click handler
  const handlePageClick = (event) => {
    setPage(event.selected);
  };

  return (
    <div className="main_content">
      <div className="container-fluid">
        <div className="page-header mb-4">
          <h2 className="mb-0">Old Users</h2>
          <div className="mt-3">
            <input
              type="text"
              placeholder="Search by Name / Phone / ID"
              className="form-control w-50"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        </div>

        <section>
          <div className="table-responsive">
            {!filteredUsers || filteredUsers.length === 0 ? (
              <div className="no_data_found">
                <p>No data found</p>
              </div>
            ) : (
              <table className="common_table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Balance</th>
                    <th>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user, index) => {
                     const maskPhoneNumber = (phone) => {
                                                phone = String(phone);
                                                if (!phone || phone.length < 2) {
                                                    return phone;
                                                }
                                                const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
                                                return replaced;
                                            };
                   return <tr key={user._id}>
                      <td>{index + 1 + page * _limit}</td>
                      <td>{user._id}</td>
                      <td>
                        <Link to={`/user-details/${user._id}`} style={{ textDecoration: 'none', color: 'blue' }}>
                          {user.Name}
                        </Link>
                      </td>
                      {permissions?.userMobile ? (
                                                        <td>{user?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(user?.Phone)}</td>
                                                    )
                                                    }
                      <td>{user.Wallet_balance}</td>
                      <td>{moment(user.updatedAt).format('DD-MM-YYYY hh:mm A')}</td>
                    </tr>
})}
                </tbody>
              </table>
            )}
          </div>

          {totalPages > 1 && (
            <div className="d-flex justify-content-center mt-4">
              <ReactPaginate
                previousLabel={'← Previous'}
                nextLabel={'Next →'}
                breakLabel={'...'}
                pageCount={totalPages}
                marginPagesDisplayed={1}
                pageRangeDisplayed={2}
                onPageChange={handlePageClick}
                containerClassName={'pagination'}
                pageClassName={'page-item'}
                pageLinkClassName={'page-link'}
                previousClassName={'page-item'}
                previousLinkClassName={'page-link'}
                nextClassName={'page-item'}
                nextLinkClassName={'page-link'}
                breakClassName={'page-item'}
                breakLinkClassName={'page-link'}
                activeClassName={'active'}
                forcePage={page}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default OldUsersComponent;


