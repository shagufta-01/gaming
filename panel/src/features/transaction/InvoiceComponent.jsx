import React, { useEffect } from 'react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import Swal from 'sweetalert2';
import dayjs from 'dayjs';
import html2pdf from 'html2pdf.js';


const InvoiceComponent = ({ socket, size }) => {
    const { id } = useParams()
    const adminId = localStorage.getItem("userId")
    const [invoiceHistory, setInvoiceHistory] = useState([])
    const [settingData, setSettngData] = useState();

    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("userDepositeTrxn", { id, adminId })
    }, [id, adminId, size])


    useEffect(() => {
        socket.on("setuserDepositeTrxn", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: error?.msg,
                        icon: "error"
                    });
                }
                setInvoiceHistory(res?.data);
            } catch (error) {
                Swal.fire({
                    title: error?.msg,
                    icon: "error"
                });
            }
        });
        return () => {
            socket.off("setuserDepositeTrxn");
        };
    }, [socket, size]);



    // =========Site setting data===========
    useEffect(() => {
        socket.emit('settingList', null);
    }, [size]);

    useEffect(() => {
        socket.on('setSettingList', (res) => {
            setSettngData(res?.data[0])
        });
    }, [socket, size]);


    const downloadInvoice = () => {
        const element = document.getElementById('invoiceContent');
        html2pdf().from(element).save();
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
                                        <h2 className="mb-0">Invoice</h2>
                                        <div className=''>
                                            <div className='form-group'>
                                                <button className='bg_blue' onClick={downloadInvoice}>Download Invoice</button>

                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section id="invoiceContent" className='p-3'>
                        <div className='invoice_main_box'>
                            <div className='company_info_date_main'>
                                <div className='company_info'>
                                    <h3>{settingData?.CompanyName}</h3>
                                    <p>{settingData?.CompanyAddress}</p>
                                    <h4>GSTIN : {settingData?.companyGstNo}</h4>
                                    <h5>MOB: <span> {settingData?.CompanyMobile} </span>| <span>  webtechdipti@gmail.com </span></h5>
                                </div>

                                <div className='date_voucher'>
                                    <div className='date_voucher_inner'>
                                        <div className='date_voucher_first'>
                                            <h3>DATE:</h3>
                                            <h3>Voucher No.</h3>
                                        </div>
                                        <div className='date_voucher_first'>
                                            <h3> {dayjs(invoiceHistory?.createdAt).format(
                                                'hh:mm a, MMM DD, YYYY'
                                            )}</h3>
                                            <h3>  {invoiceHistory?.referenceId}</h3>
                                        </div>
                                    </div>
                                    <div className='payment_mode_details'>
                                        <h3>Mode of Payment/ Transaction Id</h3>
                                        <div className='payment_details'>
                                            <h4>Payment Method:  <span> {invoiceHistory?.payment_gatway} </span></h4>
                                            {/* <h4>OrerId:  <span>{invoiceHistory?.order_id} </span></h4> */}
                                            <h4>TxnId:  <span>{invoiceHistory?.id} </span></h4>

                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className='payer_details_main'>
                                <h3>TO</h3>
                                <div>
                                    {console.log("first", invoiceHistory)}
                                    <h3>{invoiceHistory?.User_id?.Name} <span> ({invoiceHistory?.User_id?.Phone} ) </span></h3>
                                    <h3>Email:
                                        <span>
                                            {invoiceHistory?.User_id?.Email ? invoiceHistory?.User_id?.Email : " -"}
                                        </span>
                                    </h3>
                                </div>
                            </div>

                            <div className='description_details_main'>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>S.No.</th>
                                            <th>DESCRIPTION</th>
                                            <th className='text-center'>HSN CODE</th>
                                            <th className='text-center'>AMOUNT</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>1</td>
                                            <td>Advance Received for Supply of Services</td>
                                            <td className='text-center'>998439</td>
                                            <td className='text-center'>{invoiceHistory?.amount}</td>
                                        </tr>
                                        <tr className='text-center'>
                                            <td rowSpan="1"></td>
                                            <td rowSpan="1"></td>
                                            <td>Total</td>
                                            <td>{invoiceHistory?.amount}</td>
                                        </tr>
                                        {/* <tr className='text-center'>
                                            <td >GST Deduction</td>
                                            <td>270</td>
                                        </tr>

                                        <tr className='text-center'>
                                            <td> WALLET TOP-UP</td>
                                            <td>270</td>
                                        </tr> */}


                                        <tr>
                                            <td rowSpan="2" colSpan="2" className='paying_details ' > <span className='text-center mb-2'>Pay To</span>
                                                <span className='text-left'>{settingData?.CompanyName}</span>
                                                <span>Account No :-  {settingData?.companyAccNo} </span>
                                                <span>ISFC Code : {settingData?.companyIfsc}</span>
                                                <span> BANK : {settingData?.companyBankName}</span>
                                            </td>

                                            {/* <td className='text-center'> Round Off</td>
                                            <td className='text-center'>0.4</td> */}
                                        </tr>

                                        <tr className='text-center'>
                                            <td > <b> GRAND TOTAL</b></td>
                                            <td> <b> {invoiceHistory?.amount}</b></td>
                                        </tr>


                                        <tr>
                                            <td colSpan="3" >Receiver signature</td>

                                            <td className='text-center'>
                                                <p> FOR {settingData?.CompanyName}
                                                </p>
                                                <p> Authorised Signatory
                                                </p>
                                            </td>

                                        </tr>


                                    </tbody>
                                </table>

                            </div>

                        </div>
                        <div className='sign_main'>
                            <p> <i> This is a computer generated invoice no signature required. </i></p>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default InvoiceComponent
