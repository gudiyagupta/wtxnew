interface DetailsProps {
  details: any;
}

const BusinessDetails: React.FC<DetailsProps> = ({ details }) => {
  return (
    <>
      <div className="mb-4 position-relative">
        <h5 className="fw-bold">Business Information</h5>
        <p className="mb-1">Registered Business Name: Geek Food Inc.</p>
        <p className="mb-1">USDA (FSA) Farm Number: 1234567</p>
        <p className="mb-0">
          Registered Business Address: 2343 Rainbow Road, Pomona, California,
          United States, 91766
        </p>
        <button className="btn btn-outline-primary btn-sm position-absolute top-0 end-0">
          Edit
        </button>
      </div>
    </>
  );
};

export default BusinessDetails;
