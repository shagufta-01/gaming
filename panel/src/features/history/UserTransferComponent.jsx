import dayjs from "dayjs"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { Link, useParams } from "react-router-dom"

const UserTransferComponent = ({ socket, size, permissions }) => {
    const { id } = useParams()

    const adminId = localStorage.getItem("userId")

    const [depositTransfer, setDepositTransfer] = useState([])
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)

    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };

    useEffect(() => {
        socket.emit("userDepositeTransferHistory", { id, page, _limit, _q: query, adminId })
    }, [id, page, _limit, query, size, adminId])


    useEffect(() => {
        socket.on("setuserDepositeTransferHistory", (res) => {
            if (res?.status === false) {
                Swal.fire({
                    title: res.msg,
                    icon: "error"
                });
            }

            setTotalEntries(res?.totalEntries)
            setDepositTransfer(res?.data);
            setIsLoading(false);
            setHasMore(res.data.length === _limit);

        });
        return () => {
            socket.off("setuserDepositeTransferHistory");
        };

    }, [socket, size]);



    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
    };

    return (
        <>
            <div className="main_content">
                <div className="container-fluid">

                    <section>

                        <div className="table-responsive">
                            {!depositTransfer?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Name</th>
                                            <th scope="col">Mobile</th>
                                            <th scope="col">Deposite Type</th>
                                            <th scope="col">Paytm Number</th>
                                            <th scope="col">Amonut</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {depositTransfer && depositTransfer.map((item, index) => (
                                            <tr key={item._id}>
                                                <td>{index + 1}</td>
                                                <td><Link to={`/user-details/${item?.User_id?._id}`}>{item?.User_id?.Name}</Link></td>
                                                <td>   {permissions?.userMobile ? (
                                                    <td>{item?.User_id?.Phone}</td>
                                                ) : (
                                                    <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>
                                                )}</td>
                                                <td>{item?.payment_gatway}</td>
                                                <td>{item?.upi_no ? item?.upi_no : "-"}</td>
                                                <td> ₹ {item?.amount}</td>

                                                <td > <span className={item.status === 'FAILED' ? 'bg_red' : (item.status === 'paid' ? 'bg_green' : (item.status === 'Pending' ? 'bg_blue' : 'bg_green'))}>{item?.status}</span>  </td>

                                                <td>{dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>

                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                        </div>
                        {hasMore && !isLoading && depositTransfer.length < totalEntries && (
                <div className="text-center">
                    <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
                </div>
            )}
                    </section>
                </div>
            </div>
        </>
    )
}

export default UserTransferComponent
