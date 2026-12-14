import { Link, useParams } from "react-router-dom"
import { useEffect, useState } from "react"
import dayjs from "dayjs"
import socket from "../../app/socket"

const ReferralHistoryComponent = () => {
    const { id } = useParams()
    const [userDetail, setUserDetail] = useState([])
    const adminId = localStorage.getItem("userId")
    const [_limit, setLimit] = useState(10)
    const [referalhistory, setReferalhistory] = useState([])
    const referralCode = userDetail?.referral_code


    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("userDataById", { id, adminId })
    }, [id, adminId])


    useEffect(() => {
        socket.on("setuserDataById", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setUserDetail(res?.data);
            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setuserDataById");
        };
    }, [socket]);

    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("userReferralHistory", { referralCode, adminId })
    }, [referralCode, adminId])


    useEffect(() => {
        socket.on("setuserReferralHistory", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                console.log(res?.data,'refer his');
                setReferalhistory(res?.data);
            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setuserReferralHistory");
        };
    }, [socket]);
    return (
        <>
            <section>
                <div className="table-responsive">
                    {referalhistory && referalhistory?.length === 0 ? <div className='no_data_found'>
                        <p>No data found</p>
                    </div> : <table className="common_table">
                        <thead>
                            <tr>
                                <th scope="col">#</th>
                                <th scope="col">Id</th>
                                <th scope="col">Earned From</th>
                                <th scope="col">Phone</th>
                                <th scope="col">Amount</th>
                                <th scope="col">Closing Balance</th>
                                <th scope="col">Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {referalhistory && referalhistory.map((refer, index) => (
                                <tr key={index}>
                                    <th scope="row">{index + 1}</th>
                                    <td>{refer?.battleId}</td>
                                    <td>{refer?.earned_from?.Name}</td>
                                    <td>
                                    <Link
                                                                to={`/user-details/${refer?.earned_from?._id}`}
                                                              >
                                                                {" "}
                                                                {refer?.earned_from?.Phone}{" "}
                                                              </Link>
                                                              </td>
                                    <td>₹ {refer?.amount}</td>
                                    <td>₹ {refer?.closing_balance}</td>
                                    <td style={{ minWidth: "80px" }}>  {dayjs(refer?.createdAt).format(
                                        'hh:mm a, MMM DD, YYYY'
                                    )}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>}

                </div>
            </section>
        </>
    )
}

export default ReferralHistoryComponent
