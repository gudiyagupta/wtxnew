'use client';
/* eslint-disable*/
import Link from "next/link";
import footerdata from "../../data/footer.json"
function PublicFooter() {
  return (
    <div>
      <footer className="footer">
        <div className="container">
          <div className="row g-4 py-4">
            <div className="col-12 col-md-1 col-lg-1">
            </div>
            {
              footerdata.map((data: any, index) => (
                <>
                  <div className="col-12 col-md-2 col-lg-2" key={index}>
                    <h6 className="mb-4">{data.title}</h6>
                    <div className="row">
                      <div className="col-12">
                        {/* list */}
                        <ul className="nav flex-column">
                          {data.links.map((link: any, index:any) => (
                            <li className="nav-item mb-2" key={index}><Link href={link.url} className="nav-link text-primary">{link.text}</Link></li>
                          ))
                          }
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              ))
            }


            <div className="col-12 col-md-1 col-lg-1">
            </div>
          </div>
          <div className="border-top py-4">
            <div className="row align-items-center">
              <div className="col-lg-3 text-lg-start text-center mb-2 mb-lg-0">
                <ul className="list-inline mb-0">
                  <li className="list-inline-item text-dark">Social Media</li>
                  <li className="list-inline-item ">
                    <Link href="#!" className="text-primary"><i className="bi bi-facebook"></i></Link>
                  </li>
                  <li className="list-inline-item">
                    <Link href="#!" className="text-primary"><i className="bi bi-linkedin"></i></Link>
                  </li>
                  <li className="list-inline-item">
                    <Link href="#!" className="text-primary"><i className="bi bi-twitter"></i></Link>
                  </li>
                  <li className="list-inline-item">
                    <Link href="#!" className="text-primary"><i className="bi bi-instagram"></i></Link>
                  </li>
                  <li className="list-inline-item">
                    <Link href="#!" className="text-primary"><i className="bi bi-youtube"></i></Link>
                  </li>
                </ul>
              </div>
              <div className="col-lg-3 d-flex gap-4">
                <Link className="text-primary" href={"/privacy-policy"}>Privacy Policy</Link>
                <Link className="text-primary" href={"/terms"}>Terms and conditions</Link>
                </div>
              <div className="col-lg-6 mt-4 mt-md-0">
                <ul className="list-inline mb-0 text-lg-end text-center">
                  <li className="list-inline-item mb-2 mb-md-0 text-dark">Trade on the go with WorldTradeX app</li>
                  <li className="list-inline-item ms-4">
                    <Link href="#!"> <img src="	https://freshcart.codescandy.com/assets/images/appbutton/appstore-btn.svg" style={{ width: 140 }} /></Link></li>
                  <li className="list-inline-item">
                    <Link href="#!"> <img src="	https://freshcart.codescandy.com/assets/images/appbutton/googleplay-btn.svg" style={{ width: 140 }} /></Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-top py-4 text-center">
            <div className="row align-items-center grid-center">
              <div className="flex-column align-items-center">
                © 1999-2023 <Link href='/' className="text-primary">WorldTradeX</Link>. All rights reserved.
              </div>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default PublicFooter;
