import React from 'react';
import { Offcanvas } from 'react-bootstrap';
import { Check, X } from 'lucide-react';
import './productCreation.css';

interface Props {
  show: boolean;
  onClose: () => void;
  onSelectMode?: (mode: 'ai' | 'manual') => void;
}

export default function ProductChooseModeModal({
  show,
  onClose,
  onSelectMode,
}: Props) {
  const handleSelect = (mode: 'ai' | 'manual') => {
    // if (onSelectMode) {
    //   onSelectMode(mode);
    //   return;
    // }
    window.location.href =
      mode === 'ai'
        ? '/app/product/create?mode=ai'
        : '/app/product/create?mode=manual';
  };

  return (
    <Offcanvas
      show={show}
      onHide={onClose}
      placement="end"
      backdrop
      scroll={false}
      className="pcm-offcanvas"
    >
      <Offcanvas.Body className="pcm-body">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="pcm-title mb-3">Select Product Mode</h5>
          <button
            onClick={onClose}
            className="pc-close pcm-close p-2 border-0 bg-transparent"
            aria-label="Close"
          >
            <X size={22} color="#666" />
          </button>
        </div>

        <div className="pcm-separator" />

        <p className="pcm-subtitle">
          How would you like to add your product?
        </p>

        <div className="pcm-cards">
          <div className="pcm-card">
            <div className="d-flex justify-content-between align-items-start">
              <h6 className="pcm-card-title mb-0">AI Mode</h6>
              <button
                className="pcm-select-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect('ai');
                  console.log('AI Mode selected');
                }}
              >
                Select
              </button>
            </div>
            <div className="pcm-card-separator" />
            <ul className="pcm-list">
              <li><Check size={16} /> Automatic product recognition</li>
              <li><Check size={16} /> OCR for packaged products</li>
              <li><Check size={16} /> Auto-filled descriptions</li>
              <li><Check size={16} /> Time-saving & accurate</li>
            </ul>
          </div>

          <div className="pcm-card">
            <div className="d-flex justify-content-between align-items-start">
              <h6 className="pcm-card-title mb-0">Manual Mode</h6>
              <button
                className="pcm-select-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect('manual');
                }}
              >
                Select
              </button>
            </div>
            <div className="pcm-card-separator" />
            <ul className="pcm-list">
              <li><Check size={16} /> Complete control over details</li>
              <li><Check size={16} /> Custom product descriptions</li>
              <li><Check size={16} /> Perfect for unique products</li>
              <li><Check size={16} /> AI assisted descriptions available</li>
            </ul>
          </div>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
