import React from 'react';
import CloseIcon from '../../assets/Close.png';

interface ConfirmItemsModalProps {
  open: boolean;
  boxes: string[];
  onClose: () => void;
  onScanQr: () => void;
}

export function ConfirmItemsModal({ open, boxes, onClose, onScanQr }: ConfirmItemsModalProps) {
  if (!open) return null;

  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      id="confirmItemsModal"
      role="dialog"
      aria-labelledby="confirmItemsModalTitle"
      aria-modal="true"
      tabIndex={-1}
    >
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" role="document" style={{ maxWidth: '900px' }}>
        <div className="modal-content">
          <div className="modal-header border-bottom">
            <h5 className="modal-title fw-bold" id="confirmItemsModalTitle">
              Confirm Items
            </h5>
            <div className="position-absolute top-0 end-0 p-2">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>
          </div>
          <div className="modal-body">
            <div className="table-responsive" style={{ maxHeight: '450px' }}>
              <table className="table table-bordered table-hover mb-0">
                <thead className=" bg-white" style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                  <tr>
                    <th>Box</th>
                    <th>Tracker Info</th>
                    <th>Temperate Date</th>
                    <th>Last Update</th>
                  </tr>
                </thead>
                <tbody>
                  {boxes.map((box, index) => (
                    <tr key={`${box}-${index}`}>
                      <td>{box}</td>
                      <td>No Tracker</td>
                      <td>No Date Founded</td>
                      <td>No Date Founded</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="modal-footer border-top">
            <button
              type="button"
              className="btn btn-dark px-4 py-2"
              onClick={onScanQr}
            >
              Scan QR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

