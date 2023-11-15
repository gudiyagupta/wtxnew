import React from 'react'

const page = () => {
  return (
   <div className="container my-5">
        <div className="row d-flex justify-content-center align-items-center flex-column" style={{height: '75vh'}}>
          <img src="https://wtx-cdn.s3.amazonaws.com/order-placed.png" alt="" className="img-fluid" style={{width: '200px'}} />
          <h1 className='text-center my-4'>Your Order Was Placed Succcessfully</h1>
          <a href="/orders" className='btn btn-dark px-3' style={{width: 'fit-content'}}>View Your Orders</a>
        </div>
   </div>
  )
}

export default page