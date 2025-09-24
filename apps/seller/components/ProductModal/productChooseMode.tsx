import React from 'react';
import { Modal, Tooltip, } from 'react-bootstrap';
import { Edit3, CheckCircle2, Check } from 'lucide-react';
import './productCreation.css';

interface Props {
  show: boolean;
  onClose: () => void;
}

export default function ProductChooseModeModal({ show, onClose }: Props) {
  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title className='mt-2'>Select Product Mode</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <h5 className="text-center fw-bold mb-4">
          How would you like to add your product?
        </h5>
        <div className="d-flex flex-column flex-md-row gap-3">
          
          {/* AI Mode */}
          <div className="pc-mode-card">
            <div className="pc-mode-icon">
                  <CheckCircle2 size={22} />
           
            </div>
            <div className="pc-mode-title">AI Mode</div>
            <div className="pc-points">
              <p><Check size={16} color="green" className="me-1" /> Automatic product recognition</p>
              <p><Check size={16} color="green" className="me-1" /> OCR for packaged products</p>
              <p><Check size={16} color="green" className="me-1" /> Auto-filled descriptions</p>
              <p><Check size={16} color="green" className="me-1" /> Time-saving & accurate</p>
            </div>

            <div className="d-grid">
              <button
                className="btn btn-dark mb-1"
                onClick={() => {
                  window.location.href = '/app/product/create?mode=ai';
                }}
              >
                Use AI Mode
              </button>
             
            </div>
          </div>

          {/* Manual Mode */}
          <div className="pc-mode-card">
            <div className="pc-mode-icon">
               <Edit3 size={22} /> {/* Edit icon for AI Mode */}
            </div>
            <div className="pc-mode-title">Manual Mode</div>
            <div className="pc-points">
              <p><Check size={16} color="green" className="me-1" /> Complete control over details</p>
              <p><Check size={16} color="green" className="me-1" /> Custom product descriptions</p>
              <p><Check size={16} color="green" className="me-1" /> Perfect for unique products</p>
              <p><Check size={16} color="green" className="me-1" /> AI assisted descriptions available</p>
            </div>

            <div className="d-grid">
              <button
                className="btn btn-dark mb-1"
                onClick={() => {
                  window.location.href = '/app/product/create?mode=manual';
                }}
              >
                Use Manual Mode
              </button>
             
            </div>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}
