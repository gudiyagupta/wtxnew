import { AlertTriangleIcon } from 'lucide-react';

const TrackerNotAssinged = () => {
  return (
    <>
      <div className="blurred-background mt-10">
        <div className="d-flex flex-column gap-2 align-items-center justify-content-center mt-2">
          <AlertTriangleIcon />
          <p>Integrity tracker is not associated with this order</p>
        </div>
      </div>
    </>
  );
};
export default TrackerNotAssinged;
