import React from 'react';
import { CheckCircle } from 'lucide-react';

const AboutPPD = () => {
  return (
    <div className="py-8 py-md-14 bg-light mt-14">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="display-6 fw-bold mb-3">What is PPD?</h2>
          <p
            className="lead text-secondary mx-auto"
            style={{ maxWidth: '800px' }}
          >
            Packers, Processors & Distributors (PPD) is the vital entity of
            World TradeX that specializes in converting raw materials into
            finished goods in the food and agriculture sectors.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-md-6">
            <div className="card h-100 p-4 border-light card-hover">
              <div
                className="icon-bg-green rounded-circle d-flex align-items-center justify-content-center mb-4"
                style={{ width: '64px', height: '64px' }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 6V12L16 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <h3 className="h4 fw-semibold mb-3">Efficient Production</h3>
              <p className="text-secondary">
                We manage the entire production process, ensuring high-quality
                food and agricultural products are manufactured according to
                specifications and standards.
              </p>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card h-100 p-4 border-light card-hover">
              <div
                className="icon-bg-amber rounded-circle d-flex align-items-center justify-content-center mb-4"
                style={{ width: '64px', height: '64px' }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M16 4H18C18.5304 4 19.0391 4.21071 19.4142 4.58579C19.7893 4.96086 20 5.46957 20 6V20C20 20.5304 19.7893 21.0391 19.4142 21.4142C19.0391 21.7893 18.5304 22 18 22H6C5.46957 22 4.96086 21.7893 4.58579 21.4142C4.21071 21.0391 4 20.5304 4 20V6C4 5.46957 4.21071 4.96086 4.58579 4.58579C4.96086 4.21071 5.46957 4 6 4H8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M15 2H9C8.44772 2 8 2.44772 8 3V5C8 5.55228 8.44772 6 9 6H15C15.5523 6 16 5.55228 16 5V3C16 2.44772 15.5523 2 15 2Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="h4 fw-semibold mb-3">Seamless Logistics</h3>
              <p className="text-secondary">
                We handle the entire logistics chain from production to
                delivery, ensuring your products reach their destination
                efficiently and safely.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 bg-white p-4 rounded">
          <h3 className="h3 fw-bold mb-4">Why Choose PPD?</h3>
          <div className="row g-3">
            <div className="col-md-6">
              <div className="d-flex align-items-start">
                <CheckCircle
                  className="text-success me-2 flex-shrink-0"
                  size={22}
                />
                <p className="mb-2">
                  Specialized in food and agriculture production
                </p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex align-items-start">
                <CheckCircle
                  className="text-success me-2 flex-shrink-0"
                  size={22}
                />
                <p className="mb-2">End-to-end production management</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex align-items-start">
                <CheckCircle
                  className="text-success me-2 flex-shrink-0"
                  size={22}
                />
                <p className="mb-2">Global logistics capabilities</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex align-items-start">
                <CheckCircle
                  className="text-success me-2 flex-shrink-0"
                  size={22}
                />
                <p className="mb-2">
                  Sustainability-focused production methods
                </p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex align-items-start">
                <CheckCircle
                  className="text-success me-2 flex-shrink-0"
                  size={22}
                />
                <p className="mb-2">Integrated with World TradeX ecosystem</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex align-items-start">
                <CheckCircle
                  className="text-success me-2 flex-shrink-0"
                  size={22}
                />
                <p className="mb-2">
                  Extensive network of production facilities
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPPD;
