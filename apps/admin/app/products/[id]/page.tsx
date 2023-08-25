"use client"
/* eslint-disable */
import Layout from '../../../components/layout/layout';
import Header from '../../../../../libs/shared/ui/src/components/header/header';
import { useState } from 'react';
import { useParams } from 'next/navigation';

// QUERIES
const getProduct = /* GraphQL */ `
  query GetProduct($id: ID!) {
    getProduct(id: $id) {
      active
      attributes
      description
      image
      images
      listPrice
      tierPrice
      unitPrice
      seller {
        name
        email
        address
        profile
        rating
    }
  }
}
`;
// QUERIES END
export interface IdProps { }

export function Id(props: IdProps) {
  const [tab, setTab] = useState('details');
  const params = useParams();
  const Id =params.id
 
  
  return (
    <Layout>
      <Header heading='Product Name' />
      <div className='d-lg-flex p-3 mt-5'>
        <div className="col">
          {/* CAROUSEL */}
          <div id="carouselExampleIndicators" className="carousel slide" data-ride="carousel">
            <div className="carousel-inner">
              <div className="carousel-item active">
                <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" alt="First slide" />
              </div>
              <div className="carousel-item">
                <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_5EA44279-C466-4B87-8F51-0E181B76043C-72894-00000062430D8DC2.jpg" alt="Second slide" />
              </div>
              <div className="carousel-item">
                <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_5EA44279-C466-4B87-8F51-0E181B76043C-72894-00000062430D8DC2.jpg" alt="Third slide" />
              </div>
            </div>
            <a className="carousel-control-prev" href="#carouselExampleIndicators" role="button" data-slide="prev">
              <span className="carousel-control-prev-icon" aria-hidden="true" />
            </a>
            <a className="carousel-control-next" href="#carouselExampleIndicators" role="button" data-slide="next">
              <span className="carousel-control-next-icon" aria-hidden="true" />
            </a>
          </div>
        </div>
        {/* CARD */}
        <div className="card col">
          <div className="card-body ">
            <h4>Oranges</h4>
            <p> Lorem ipsum dolor sit amet consectetur adipisicing elit. Autem veniam, facilis similique et qui recusandae at porro necessitatibus eos voluptatum ipsam quo iure asperiores tempora velit consequuntur excepturi sapiente pariatur illum, accusantium architecto error in. Soluta id sapiente adipisci laborum.</p>
            <h4>Price:</h4>
            <p>$10</p>
          </div>
        </div>
      </div>
      {/* TABS */}
      <ul className="nav nav-tabs nav-overflow header-tabs mt-1">
        <li className="nav-item">
          <div className={`nav-link ${tab === 'details' && 'active'}`} aria-current="page" onClick={() => { setTab("details") }}>Product Details</div>
        </li>
        <li className="nav-item">
          <div className={`nav-link ${tab === 'products' && 'active'}`} onClick={() => { setTab("products") }}>Seller Details</div>
        </li>
      </ul>
      {
        tab == "details" ?
          <div className="ms-1 mt-5">
            <h5>Product Specification</h5>
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptatibus nemo obcaecati omnis assumenda laudantium rerum, voluptatum atque quisquam voluptas error commodi quo alias. Esse, ipsum ipsam! Enim cumque nemo, beatae cum eveniet quia dolorem ea? Vero ad adipisci enim, perspiciatis, eos commodi facere eum officia labore tempora deserunt! Amet nihil quia omnis velit odio iste, excepturi ipsam est deserunt aspernatur tempore similique quod nemo ex rem ratione! Eligendi, illum vero.</p>
            <h5 className='mt-5'>Key Specifications</h5>
            <div className="d-flex mt-5" >
              <ul className="list-group rounded-0 w-50">
                <li className="list-group-item list-group-item-secondary border-right-0">Cras justo odio</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Dapibus ac facilisis in</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Morbi leo risus</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Porta ac consectetur ac</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Vestibulum at eros</li>
              </ul>
              <ul className="list-group rounded-0 w-50">
                <li className="list-group-item border-left-0">Cras justo odio</li>
                <li className="list-group-item border-left-0">Dapibus ac facilisis in</li>
                <li className="list-group-item border-left-0">Morbi leo risus</li>
                <li className="list-group-item border-left-0">Porta ac consectetur ac</li>
                <li className="list-group-item border-left-0">Vestibulum at eros</li>
              </ul>
            </div>
            <h5 className='mt-5'>Product Rating</h5>
            <div className="col-auto">
              <div>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-light m-1" /></span>
              </div>
            </div>
          </div> :
          <div className='ms-1 mt-5'>
            <h5>Seller Name</h5>
            <div className="d-flex mt-5" >
              <ul className="list-group rounded-0 w-50">
                <li className="list-group-item list-group-item-secondary border-right-0">Cras justo odio</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Dapibus ac facilisis in</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Morbi leo risus</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Porta ac consectetur ac</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Vestibulum at eros</li>
              </ul>
              <ul className="list-group rounded-0 w-50">
                <li className="list-group-item border-left-0">Cras justo odio</li>
                <li className="list-group-item border-left-0">Dapibus ac facilisis in</li>
                <li className="list-group-item border-left-0">Morbi leo risus</li>
                <li className="list-group-item border-left-0">Porta ac consectetur ac</li>
                <li className="list-group-item border-left-0">Vestibulum at eros</li>
              </ul>
            </div>
            <h5 className='mt-5'>Seller Rating</h5>
            <div className="col-auto">
              <div>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-warning m-1" /></span>
                <span><i className="bi bi-star-fill text-light m-1" /></span>
              </div>
            </div>
          </div>
      }
    </Layout>
  );
}

export default Id;
