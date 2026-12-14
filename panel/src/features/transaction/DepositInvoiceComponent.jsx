import React, { useEffect, useState } from 'react'

import { useParams } from 'react-router-dom'
import Swal from 'sweetalert2';
import dayjs from 'dayjs';

import html2pdf from 'html2pdf.js';

const DepositInvoiceComponent = ({ socket, size }) => {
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
    }, []);

    useEffect(() => {
        socket.on('setSettingList', (res) => {
            setSettngData(res?.data[0])
        });
    }, [socket]);



    const downloadInvoice = () => {
        const element = document.getElementById('invoiceContent');
        html2pdf().from(element).save();
    };



    return (
        <div className="main_content" >
            <div className="container-fluid">
                <div className="page-header">
                    <div className="page-block">
                        <div className="row align-items-center">
                            <div className="col-md-12">
                                <div className="page-header-title">
                                    <h2 className="mb-0">Deposite Invoice</h2>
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
                    <div className='Deposit_Invoice_main' >
                        <h1>Deposite Voucher</h1>

                        <div className='deposit_company_info'>
                            <h3>{settingData?.CompanyName}</h3>
                            <p>{settingData?.CompanyAddress}</p>
                            <h4>GSTIN : {settingData?.companyGstNo}</h4>
                            <h5>MOB: <span>{settingData?.CompanyMobile} </span></h5>
                            <h5> Email: <span> webtechdipti@gmail.com</span></h5>

                        </div>

                        <div className='deposit_invoice_to_details'>
                            <div className='deposit_invoice_to_details_inner'>
                                <h4>INVOICE TO:</h4>
                                <h2>{invoiceHistory?.User_id?.Name}</h2>
                                <h5>MOB: <span> {invoiceHistory?.User_id?.Phone} </span></h5>
                                <h5> Email: <span>  {invoiceHistory?.User_id?.Email ? invoiceHistory?.User_id?.Email : " -"}</span></h5>
                            </div>
                            <div className='deposit_invoice_to_details_inner'>
                                <h2>FHJH656313</h2>
                                <h5>Date: <span>  {dayjs(invoiceHistory?.createdAt).format(
                                    ' MMM DD, YYYY'
                                )}</span></h5>
                                <h5> Time: <span> {dayjs(invoiceHistory?.createdAt).format(
                                    'hh:mm a'
                                )}</span></h5>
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
                                        <td>Withdrawal Out of Winning Amount</td>
                                        <td className='text-center'>998439</td>
                                        <td className='text-center'> {invoiceHistory?.amount} </td>
                                    </tr>
                                    <tr className='text-center' >
                                        <td colSpan="2" ></td>
                                        <td> <b>Sub Total</b></td>
                                        <td><b>  {invoiceHistory?.amount}</b></td>
                                    </tr>
                                    <tr className='text-center'>
                                        <td colSpan="2"></td>

                                        <td> <b>Grand Total</b></td>
                                        <td><b>  {invoiceHistory?.amount}</b></td>
                                    </tr>



                                    <tr>
                                        <td rowSpan="2" colSpan="4" className='paying_details ' > <span className='text-left mb-2'> <b> Mode of Payment/ Transaction Id</b></span>
                                            <span className='text-left'>Payment Method : Bank Transfer</span>
                                            <span>TnxId :- {invoiceHistory?.referenceId} </span>
                                            <span>Status :  {invoiceHistory?.status} </span>
                                        </td>


                                    </tr>







                                </tbody>
                            </table>

                            <div className='deposit_invoice_to_details'>
                                <div className='deposit_invoice_to_details_inner'>
                                    <h4>PAID TO:</h4>
                                    <h5> <b> {settingData?.CompanyName}</b></h5>
                                    <h5>Account No : <span> {settingData?.companyAccNo}  </span></h5>
                                    <h5> IFSC Code : <span> {settingData?.companyIfsc} </span></h5>
                                    <h5> Bank : <span>{settingData?.companyBankName} </span></h5>

                                </div>
                                <div className='deposit_invoice_to_details_inner'>

                                    <h5> <b> For {settingData?.CompanyName}</b></h5>
                                    <h5>  Authorised Signatory</h5>
                                </div>
                            </div>

                        </div>


                    </div>
                    <div className='sign_main'>
                        <p> <i> This is a computer generated invoice no signature required. </i></p>
                    </div>
                </section>
            </div>
        </div>
    )
}

export default DepositInvoiceComponent
