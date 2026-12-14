import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode-generator';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchBingPayUtrUpdate } from './addCaseApi';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';

const QRCodeGenerator = () => {
    const dispatch = useDispatch()
    const location = useLocation();
    const [upi, setUpi] = useState(null)
    const navigate = useNavigate()
    const [amount, setAmount] = useState(null)

    const [utrNumber, setUtrNumber] = useState(null)




    useEffect(() => {
        let slicedPart = location.search && location.search.slice(1, location.search.length)
        let upiIntent = slicedPart;

        const urlParams = new URLSearchParams(window.location.search);
        const amt = urlParams.get('am');
        setAmount(amt)
        if (upiIntent) {
            const qr = QRCode(0, 'H');
            qr.addData(upiIntent);
            qr.make();

            const imgTag = document.createElement('img');
            imgTag.src = qr.createDataURL();
            const qrcodeDiv = document.getElementById('qrcode');

            // Check if the child elements are more than one, remove the extra children
            while (qrcodeDiv.childElementCount > 1) {
                qrcodeDiv.removeChild(qrcodeDiv.lastChild);
            }

            // If there is exactly one child, replace it
            if (qrcodeDiv.childElementCount === 1) {
                qrcodeDiv.replaceChild(imgTag, qrcodeDiv.firstChild);
            } else {
                qrcodeDiv.appendChild(imgTag);
            }
        }
        ;
    }, [location.search]);

    function extractUPI(url) {
        const match = url.match(/pa=([^&]+)/);
        return match ? decodeURIComponent(match[1]) : null;
    }


    const submitUtr = () => {

        const urlParams = new URLSearchParams(window.location.search);
        const txn = urlParams.get('txn');

        dispatch(fetchBingPayUtrUpdate({ utr_number: utrNumber, TXNID: txn })).then((res) => {
            if (res?.payload.status === false) {
                Swal.fire({
                    title: res?.payload?.msg,
                })
                navigate('/')

            } else {
                Swal.fire({
                    title: res?.payload?.data?.Message ? res?.payload?.data?.Message : "successfull",
                })
                navigate('/')
            }

        })



    }
    const copyToClipboard = () => {
        navigator.clipboard.writeText(extractUPI(window.location.href)).then(() => {
            Swal.fire({
                title: 'Copied',
                icon: "success",
                // confirmButtonText: 'OK'
            })
        }).catch(err => {
            console.error('Could not copy text: ', err);
        });
    };
    return (
        <div className='landing_page_main other_page_main'>
            <div style={{ textAlign: "center" }}>
                <div className='page_heading_div'>
                    <h2 className='mt-3'>Please pay to this <b>QR</b> Code</h2>
                </div>
                <div id="qrcode"></div>
                <div style={{ marginBottom: "20px" }}>{extractUPI(window.location.href)}</div>
                <span onClick={copyToClipboard} className='copy_btn' >COPY</span>
                <div>
                    <div className='mt-2 text-danger fw-500 fs-6'> कृपया यूटीआर नंबर भरें, अन्यथा आपका भुगतान सफल नहीं होगा। यूटीआर नंबर अनिवार्य है</div>
                    <div className="payemnt_proof_main_div mt-3">
                        <div className="input-group input-group-sm mb-1">
                            <label className="commaon_label">Enter Amount</label>
                            <input type="text" className="commaon_input_box" placeholder="Enter amount" value={amount} readOnly />
                        </div>
                        <div className="input-group input-group-sm mb-1">
                            <label className="commaon_label">Enter UTR Number</label>
                            <input type="text" className="commaon_input_box" placeholder="Enter UTR Number " value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} />
                        </div>
                        <div className="text-center mb-5">
                            <button className="btn btn-primary mb-1" onClick={submitUtr}>Deposit</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QRCodeGenerator;
