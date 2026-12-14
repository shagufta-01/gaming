import React, { useEffect, useState } from "react";

const ExchangeWallet = ({socket,size}) => {
    const[amount,setAmount] = useState(null);
    const[phone,setPhone] = useState(null);
    const userId = localStorage.getItem('udata')

    const handleWalletExchange = () => {
        const body = {
            Amount:amount,
            phone,
            id:userId
        }
        if(!amount || !phone){
            alert('Enter Phone/Amount Number')
        }
        else if(amount <= 0){
            alert('Invalid Phone Number')
        }
        else{
           socket.emit('frndTransferAmount',body) 
        }
    }
    useEffect(()=>{
        socket.on('setFrndTransferAmount',(res)=>{
            console.log(res)
        })
    },[socket])
    return(
        <>
        <div>
            <input placeholder="Enter Amount" value={amount} onChange={(e)=>setAmount(e.target.value)}/>
            <input placeholder="Friend Phone" value={phone} onChange={(e)=>setPhone(e.target.value)}/>
            <button onClick={handleWalletExchange}>Send</button>
        </div>
        </>
    )
}

export default ExchangeWallet;