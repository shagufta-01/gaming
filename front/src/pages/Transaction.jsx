import React from 'react'
import TransactionComponent from '../features/transactionHistory/TransactionComponent'

const Transaction = (props) => {
    return (
        <>
            <TransactionComponent {...props} />
        </>
    )
}

export default Transaction
