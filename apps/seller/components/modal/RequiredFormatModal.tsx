import React from 'react';
import { UploadCSVInfocolumns } from 'apps/seller/data/uploadCSVInfo';
interface Props {
  onClose: () => void;
}

const RequiredFormatModal: React.FC<Props> = ({ onClose }) => (
  <div
    className="modal show d-block"
    id="exampleModalCenter"
    role="dialog"
    aria-labelledby="exampleModalCenterTitle"
    aria-hidden="true"
  >
    <div
      className="modal-dialog modal-dialog-centered"
      role="document"
      style={{ maxWidth: '600px' }}
    >
      <div className="modal-content" style={{ maxHeight: '600px' }}>
        <div className="modal-header">
          <h5 className="modal-title">Required columns & format</h5>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
          ></button>
        </div>
        <div className="modal-body overflow-auto">
          <table className="table table-bordered mb-0">
            <thead>
              <tr>
                <th className="text-dark">Column Name</th>
                <th className="text-dark">Expected Format / Notes</th>
              </tr>
            </thead>
            <tbody>
              {UploadCSVInfocolumns.map((col) => (
                <tr key={col.name}>
                  <td>{col.name}</td>
                  <td>{col.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
);

export default RequiredFormatModal;
