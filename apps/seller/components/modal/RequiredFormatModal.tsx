'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { UploadCSVInfocolumns } from 'apps/seller/data/uploadCSVInfo';
interface Props {
  onClose: () => void;
}

const RequiredFormatModal: React.FC<Props> = ({ onClose }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      className="modal show d-block"
      id="exampleModalCenter"
      role="dialog"
      aria-labelledby="exampleModalCenterTitle"
      aria-modal="true"
      style={{
        zIndex: 100000,
        backgroundColor: 'rgba(0, 0, 0, 0.35)',
      }}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        style={{
          maxWidth: '550px',
          width: '70%',
          transform: 'translateX(-40px)',
          marginRight: '600px',
        }}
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
          <div className="custom-scrollbar">
            <table className="table table-bordered mb-0 ">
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
    </div>,
    document.body
  );
};

export default RequiredFormatModal;
