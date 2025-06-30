interface DetailsProps {
  details: any;
  handleAddFarm: () => void;
}
const FarmDetails: React.FC<DetailsProps> = ({ details, handleAddFarm }) => {
  return (
    <div>
      <div className="mb-4 position-relative">
        <div className="d-flex align-items-baseline justify-content-between">
          <h5 className="fw-bold">Farm Details</h5>
          <button className="btn_light_blue" onClick={handleAddFarm}>
            Add New Farm
          </button>
        </div>
        <div>
          {details && details?.length > 0 ? (
            details?.map((item: any, index: any) => {
              return (
                <>
                  <div className="d-flex align-items-center mt-2" key={index}>
                    <div
                      className={
                        item?.location?.addressLine?.length > 30 ||
                        item?.location?.addressLine2?.length > 30 ||
                        item?.location?.farmName?.length > 30
                          ? 'farm_details farm-overflow'
                          : 'farm_details'
                      }
                    >
                      <div className="d-block">
                        <p className=" tit-1 mb-1">{item?.farmName}</p>
                        <p className="farm_info tit-1 mb-1">
                          {item?.farmNumber}
                        </p>
                        <p className=" tit-1 mb-0">
                          {item?.location?.addressLine1} ,
                          {item?.location?.addressLine2},
                          {item?.location?.country},{item?.location?.state},
                          {item?.location?.city},{item?.location?.zipCode}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              );
            })
          ) : (
            <div className="d-flex align-items-center justify-content-center py-10">
              <p className="f-16">No Farm To Display</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FarmDetails;
