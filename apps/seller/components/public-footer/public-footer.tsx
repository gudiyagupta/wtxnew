import footerData from '../../data/footer.json'

export function PublicFooter() {

  return (
    <div>
      <>
        <footer className="footer dark-mode bg-dark">
          <div className="container pt-lg-4 pb-2 text-white">
            <div className="d-lg-flex justify-content-around">
              <div className="col-4">
                <div className="d-flex align-items-center gap-2">
                  <h1 className="text-white">Worldtradex.com</h1>
                </div><br />
                <div>
                  <h1 className="text-white">
                    Reach millions of B2B buyers globally
                  </h1>
                </div>
                <hr />
                <div className="d-flex gap-2 fs-3 text-white">
                  <i className="bi bi-facebook"></i>
                  <i className="bi bi-instagram"></i>
                  <i className="bi bi-linkedin"></i>
                  <i className="bi bi-buildings"></i>
                </div>
                <div className="fs-7">WorldtradexSupplier App</div>
              </div>
              {
                footerData?.map((data: any, index: number) => (
                  <div className="d-flex flex-column gap-3 px-3" key={index}>
                    <a className='nav-link' href={data?.link}>
                      <h4 className="text-white">{data?.label}</h4>
                    </a>
                    {
                      data?.sub_label &&
                      <a className='nav-link' href={data?.sub_link} target='_blank'>
                        <h4 className="text-white">{data?.sub_label}</h4>
                      </a>
                    }
                    {
                      data?.subMenu?.map((subData: any, index: number) =>
                        <a className='nav-link' href={subData?.link} target='_blank' key={index}>
                          <span className="cursor-pointer" key={index}>{subData?.label}</span>
                        </a>
                      )
                    }
                  </div>
                ))
              }
            </div>
          </div>
        </footer>
        <div className="d-flex flex-column align-items-center justify-content-center py-3 text-muted">
          <p>WorldtradexExpress | 1688.com | Tmall Taobao World | Alipay | Lazada | Taobao Global</p>
          <p>Browse Alphabetically: Onetouch | Country Search | Affiliate</p>
          <p>Product Listing Policy - Intellectual Property Protection - Privacy Policy - Terms of Use - User Information Legal Enquiry Guide - Integrity Compliance</p>
          <p> © 1999-2023 worldtradex.com. All rights reserved.  浙公网安备 33010002000092号 浙B2-20120091-4</p>
        </div>
      </>
    </div>
  );
}

export default PublicFooter;