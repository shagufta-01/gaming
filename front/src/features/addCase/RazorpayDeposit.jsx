import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import {fetchRazorpayTxnStatus} from './addCaseApi';
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";


const RazorpayDeposit=()=>{
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(()=>{
            dispatch(fetchRazorpayTxnStatus(localStorage.getItem('t_id'))).then((res)=>{
                if(res?.payload?.status){
                    
                    navigate('/home');
                }
                if(!res?.payload?.status){
                    Swal.fire({
                        title: "Payment Failed",
                        icon: "error",
                        confirmButtonText: 'OK'
                    })
                    navigate('/home')
                }
                if(res?.payload?.status==='paid'){
                    navigate('/home')
                    Swal.fire({
                        title: "Payment Successfull",
                        icon: "success",
                        confirmButtonText: 'OK'
                    })
                }
            })
    },[])
    return(
        <>
        <div style={{height:"200px"}}>
            <p style={{textAlign:'center'}}>Resirecting please Wait</p>
        </div>
        </>
    )
}
export default RazorpayDeposit