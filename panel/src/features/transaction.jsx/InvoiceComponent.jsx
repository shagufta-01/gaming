import React from 'react'

const InvoiceComponent = () => {
    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Invoicess</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='invoice_main_box'>
                            <div>
                                <div className='company_info'>
                                    <h3>CHAITANYA WEBTECH
                                        PVT. LTD</h3>
                                    <p>OFFICE NO.-433,UNNATI TOWER, VIDHYADHAR
                                        NAGAR JAIPUR-302039, RAJASTHAN</p>
                                    <h4>GSTIN : 08AALCC3882C1ZL</h4>
                                    <h5>MOB: <span> +91- 1169311448 </span>| <span> chetanyawebsolusoin@gmail.com </span></h5>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default InvoiceComponent
