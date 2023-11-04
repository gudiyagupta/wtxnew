"use client"
/* eslint-disable */
import Card from 'apps/buyer/components/product-card/product-card';
import Layout from 'apps/buyer/components/layout/layout';
import { useState } from 'react';


interface CardData {
  id: number;
  imageUrl: string;
  category?: string;
  title: string;
  rating?: number;
  price?: number;
  originalPrice?: number;
  discount?: string;
  badgeText?: string;
}
export interface IdProps { }

function Id(props: IdProps) {

  const [tab, setTab] = useState('details');
  const cardsData: CardData[] = [
    {
      id: 1,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg",
      category: "Snack & Munchies",
      title: "Haldiram's Sev Bhujia",
      rating: 4.5,
      price: 18,
      originalPrice: 24,
      badgeText: "Sale"
    },
    {
      id: 2,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg",
      category: "Bakery & Biscuits",
      title: "NutriChoice Digestive",
      rating: 4.5,
      price: 24,
      originalPrice: 35,
      discount: "30%"
    },
    {
      id: 3,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg",
      category: "Bakery & Biscuits",
      title: "Cadbury 5 Star Chocolate",
      rating: 5,
      price: 32,
      originalPrice: 35,
    },
    {
      id: 4,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-4.jpg",
      category: "Snack & Munchies",
      title: "Onion Flavour Potato",
      rating: 3.5,
      price: 3,
      originalPrice: 5,
      badgeText: "Hot"
    },
    {
      id: 5,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-5.jpg",
      category: "Instant Food",
      title: "Salted Instant Popcorn",
      rating: 4.5,
      price: 13,
      originalPrice: 18,
    },
    {
      id: 6,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-6.jpg",
      category: "Dairy, Bread & Eggs",
      title: "Blueberry Greek Yogurt",
      rating: 4.5,
      price: 18,
      originalPrice: 24,
      badgeText: "Sale",
      discount: "25%"
    },
    {
      id: 7,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-8.jpg",
      category: "Instant Food",
      title: "Kellogg's Original Cereals",
      rating: 4,
      price: 32,
      originalPrice: 35,
    },
    {
      id: 8,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-9.jpg",
      category: "Snack & Munchies",
      title: "Slurrp Millet Chocolate",
      rating: 4.5,
      price: 3,
      originalPrice: 5,
    },
    {
      id: 9,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-10.jpg",
      category: "Dairy, Bread & Eggs",
      title: "Amul Butter - 500 g",
      rating: 3.5,
      price: 13,
      originalPrice: 18,
    },
  ];
  return (
    
    <Layout>
      <div className="card bg-light border-0 rounded-4 mt-10" style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg)', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
        <div className="card-body p-lg-12">
          <h1>Organic Farms
          </h1>
        </div>
      </div>


      <ul className="nav nav-tabs nav-overflow header-tabs mt-5">
        <li className="nav-item">
          <div className={`nav-link ${tab === 'details' && 'active'}`} aria-current="page" onClick={() => { setTab("details") }}>Details</div>
        </li>
        <li className="nav-item">
          <div className={`nav-link ${tab === 'products' && 'active'}`} onClick={() => { setTab("products") }}>Products</div>
        </li>
      </ul>
      <div className="tab-content mb-10" id="myTabContent">
        {tab === "details" ?
          <>
            <div className='d-lg-flex p-3 mt-5'>
              <div className="col">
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
              <div className="card col">
                <div className=" card-body ">
                  <div className="row align-items-center pb-4 ">
                    <div className="col">
                      <h6 className="mb-0">
                        Seller Name
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        Greenwhich Farms
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center pb-4 ">
                    <div className="col">
                      <h6 className="mb-0">
                        Email ID
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        email@email.com
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center pb-4">
                    <div className="col">
                      <h6 className="mb-0">
                        Mobile Number
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        +17047249746
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center  pb-4">
                    <div className="col">
                      <h6 className="mb-0">
                        Registered on
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        2023-07-07
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center pb-4">
                    <div className="col">
                      <h6 className="mb-0">
                        Address
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        Anise, Modern Vietnamese Eatery 865 Lincoln St, Denver, CO 80203, USA
                        Zolo
                        Colardo, United States, 80203
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center pb-4">
                    <div className="col">
                      <h6 className="mb-0">
                        Seller Rating
                      </h6>
                    </div>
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

                </div>
              </div>
            </div>
            <div className='p-3 mt-5'>
              <div className="row">
                <div className="card col ms-3 pt-3">
                  <h4>About the company</h4>
                  <p>
                    Lorem ipsum dolor sit amet, consectetur adipisicing elit. Corrupti modi repellat provident cupiditate fuga explicabo facilis natus, maiores recusandae dolore est ex cumque. Quos expedita reprehenderit nostrum voluptate natus explicabo nihil debitis nemo eum nobis delectus exercitationem fuga, molestiae veniam ex quibusdam magni nam. Sint ad exercitationem accusantium, quidem saepe magni ex quas quae blanditiis illum similique neque totam id excepturi rerum cumque harum laboriosam dolor necessitatibus, aspernatur tempora vero. At natus dolore culpa rem, nam optio facilis! Odit et minus adipisci! Fugiat, maxime tempore! Beatae, dolores officiis porro error provident officia eos ipsum sapiente illo tempore at, earum recusandae? Suscipit dolorem deserunt quia fuga nostrum repellat hic, inventore distinctio modi? Laborum ut, animi quos error et officiis esse earum eligendi! Perferendis officiis enim doloribus, temporibus saepe delectus sed veritatis necessitatibus minus, blanditiis quidem itaque voluptatum voluptas id voluptatem assumenda ab iusto placeat vero! Illum rem consectetur pariatur architecto ipsa alias fugit similique in quod maxime? Eos, eum provident sapiente nisi rerum voluptatem deserunt laborum fugit velit placeat, esse, neque itaque. Non dignissimos aut maiores voluptate! Hic veniam exercitationem deserunt impedit culpa in? Provident laudantium sequi fuga ab, neque accusamus debitis dolores nam tempora molestias deleniti, aspernatur quisquam aliquid porro.                  </p>                </div>
              </div>
            </div>
            <h4 className='p-3'>Company Awards And Achievements</h4>
            <div className='d-lg-flex ps-3 gap-2'>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>

            </div>
            <h4 className='p-3 mb-3 mt-3'> Registration Certificates</h4>
            <div className='d-lg-flex ps-3 gap-2'>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
            </div>
          </>
          :
          <div>
       <div className="row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2">
       {cardsData.map((data, index) =>(
            <Card
              key={data.id}
              imageUrl={data.imageUrl}
              category={data.category}
              title={data.title}
              rating={data.rating}
              price={data.price}
              originalPrice={data.originalPrice}
              discount={data.discount}
              badgeText={data.badgeText}
            />
          ))}
          </div>
          </div>
        }

      </div>

    </Layout >
  );
}

export default Id;
