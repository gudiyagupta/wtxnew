import { Metadata } from 'next'
import SuccessClient from './success-client'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Order Success - WorldTradeX`,
  }
}



const page = () => {

  

  return (
    <div className="container my-2">
      <div className="row d-flex justify-content-center flex-column align-items-center">
       <img src="https://wtx-cdn.s3.amazonaws.com/img/order-placed-new.png" alt="" className="img-fluid" style={{width: '500px'}} />
       <SuccessClient />
      </div>
    </div>
  )
}

export default page 