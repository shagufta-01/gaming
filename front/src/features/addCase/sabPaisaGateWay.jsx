import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { PaymentInitModal } from 'pg-test-project'
import { fetchTxnSabPaisa } from './addCaseApi'
import toast from 'react-hot-toast';

const SabPaisaGateWay = (props) => {
    const [isOpen, setIsOpen] = useState(false);
    const [clientCode, setClientCode] = useState(props.clientCode);
    const [transUserName, setTransUserName] = useState(props.transUserName);
    const [transUserPassword, setTransUserPassword] = useState(props.transUserPassword);
    const [authkey, setAuthkey] = useState(props.authkey);
    const [authiv, setAuthiv] = useState(props.authiv);
    const [payerName, setpayerName] = useState(props.payerName);
    const [payerEmail, setpayerEmail] = useState(props.payerEmail);
    const [payerMobile, setpayerMobile] = useState(props.payerMobile);
    const [clientTxnId, setclientTxnId] = useState('SUBP1234554321Y');
    const [amount, setamount] = useState(props.amount);
    const [payerAddress, setpayerAddress] = useState(props.payerAddress);
    const [callbackUrl, setCallbackUrl] = useState(props.callbackUrl);
    const [amountType, setamountType] = useState("");
    const [udf1, setudf1] = useState("");
    const [udf2, setudf2] = useState("");
    const [udf3, setudf3] = useState("");
    const [udf4, setudf4] = useState("");
    const [udf5, setudf5] = useState("");
    const [udf6, setudf6] = useState("");
    const [udf7, setudf7] = useState("");
    const [udf8, setudf8] = useState("");
    const [udf9, setudf9] = useState("");
    const [udf10, setudf10] = useState("");
    const [udf11, setudf11] = useState("");
    const [udf12, setudf12] = useState("");
    const [udf13, setudf13] = useState("");
    const [udf14, setudf14] = useState("");
    const [udf15, setudf15] = useState("");
    const [udf16, setudf16] = useState(""); // // client subscribe plan detail id(refer to DB)
    const [udf17, setudf17] = useState("");
    const [udf18, setudf18] = useState("");
    const [udf19, setudf19] = useState("");
    const [udf20, setudf20] = useState("");
    const [channelId, setchannelId] = useState("");
    const [programId, setprogramId] = useState("");
    const [mcc, setmcc] = useState("");
    const location = useLocation()

    useEffect(() => {

        setIsOpen(props?.isOpen)
        setclientTxnId(props?.clientTxnId)
        setpayerName(props?.payerName)
        setpayerEmail(props?.payerEmail)
        setpayerMobile(props?.payerMobile)
        setamount(props?.amount)

    }, [props])
    const navigate = useNavigate();
    const responseValues = location?.search;
    const dispatch = useDispatch()

    useEffect(() => {

        if (responseValues) {
            navigate({
                pathname: "/result",
                state: {
                    data: responseValues
                }
            })
        }

    }, [responseValues])



    return (
        <div> {
            <PaymentInitModal
                clientCode={clientCode}
                transUserPassword={transUserPassword}
                transUserName={transUserName}
                isOpen={isOpen}
                clientTxnId={clientTxnId}
                authkey={authkey}
                authiv={authiv}
                payerName={payerName}
                payerEmail={payerEmail}
                payerMobile={payerMobile}
                payerAddress={payerAddress}
                amount={amount}
                amountType={amountType}
                udf12={udf12}
                udf13={udf13}
                udf14={udf14}
                udf15={udf15}
                udf16={udf16}
                udf17={udf17}
                onToggle={() => setIsOpen(!isOpen)}
                channelId={channelId}
                programId={programId}
                mcc={mcc}
                label={"Production"}
                env={'prod'}
            />
        }</div>
    )
}

export default SabPaisaGateWay