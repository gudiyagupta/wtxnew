import React from 'react'

const RFQDetails = () => {
  return (
    <div>
        <div className="container rfq-container1">
           { [...new Array(10)]?.map((item) =>  <div className="row rfq-container h-100" key={item}>
                <div className="col-sm-12 col-md-5 col-lg-5 right-grid1 d-flex">
                    <div className='h-100'>
                        <img className='p-image' src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png" alt="product" />
                    </div>
                    <div className='d-flex flex-column prod-detail position-relative h-100' >
                        <p><span className='tit-1'>RFQ ID: </span><span className='tit-2'> #xxxxxx</span></p>
                        <p className='tit-3'>Product Name</p>
                        <p className='tit-4'>Quantity Ordered:<b> 1000Units</b></p>
                        <div className='position-absolute bottom-0'>
                            <p className='tit-5'>RFQ Posted By: <b>User Name</b></p>
                            <p className='tit-5'>Send Quotation By: <b>8/02/24</b></p>
                        </div>
                    </div>
                </div>
                <div className="d-none d-sm-block col-md-7 col-lg-7 d-flex flex-column justify-space-between position-relative right-grid1">
                    <div className='h-50 d-flex justify-content-end'>
                    <button
                        className="btn-internal-2"
                        style={{ marginRight: '10px' }}
                    >
                        Send Quote
                    </button>
                    <button
                        className="btn-internal-1"
                        style={{ marginRight: '10px' }}
                    >
                        Message
                    </button>
                    <button
                        className="btn-internal-1"
                        style={{ marginRight: '10px' }}
                    >
                        View Details
                    </button>
                    </div>
                    <div className='h-50 info-box'>
                        <div className='d-flex flex-column justify-content-end align-items-center info-item'>
                            <p className='tit-6'>Current Bids</p>
                            <p className='tit-7'>29</p>
                        </div>
                        <div className='d-flex flex-column justify-content-end align-items-center info-item'>
                            <p className='tit-6'>Pickup</p>
                            <p className='tit-7'>City Name, State</p>
                        </div>
                        <div className='d-flex flex-column justify-content-end align-items-center info-item'>
                            <p className='tit-6'>Delivery</p>
                            <p className='tit-7'>City Name, State</p>
                        </div>
                        <div className='d-flex flex-column justify-content-end align-items-center info-item'>
                            <p className='tit-6'>Expected Delivery </p>
                            <p className='tit-7'>8/02/24</p>
                        </div>
                        <div className='d-flex flex-column justify-content-end align-items-center info-item'>
                            <p className='tit-6'>Posted On</p>
                            <p className='tit-7'>10/01/24</p>
                        </div>
                    </div>
                </div>
                <div className="d-sm-none mt-5 col-md-7 col-lg-7 d-flex flex-column justify-space-between position-relative right-grid1">
                   
                    <div className=''>
                        <div className='d-flex align-items-center info-item'>
                            <p className='tit-6'>Current Bids</p>
                            <p className='tit-7'>29</p>
                        </div>
                        <div className='d-flex align-items-center info-item'>
                            <p className='tit-6'>Pickup</p>
                            <p className='tit-7'>City Name, State</p>
                        </div>
                        <div className='d-flex align-items-center info-item'>
                            <p className='tit-6'>Delivery</p>
                            <p className='tit-7'>City Name, State</p>
                        </div>
                        <div className='d-flex align-items-center info-item'>
                            <p className='tit-6'>Expected Delivery</p>
                            <p className='tit-7'>8/02/24</p>
                        </div>
                        <div className='d-flex align-items-center info-item'>
                            <p className='tit-6'>Posted On</p>
                            <p className='tit-7'>10/01/24</p>
                        </div>
                    </div>
                     <div className='d-flex mt-5' style={{ justifyContent: "space-between"}}>
                        <div>
                            <button
                                className="btn-internal-2"
                            >
                                Send Quote
                            </button>
                        </div>
                        <div>
                            <button
                                className="btn-internal-1"
                                style={{ marginRight: '10px' }}
                            >
                                Message
                            </button>
                            <button
                                className="btn-internal-1"
                            >
                                View Details
                            </button>
                        </div>
                    </div>
                </div>
            </div> )}
        </div>
    </div>
  )
}

export default RFQDetails