import React from 'react';
import { Modal, Tooltip, } from 'react-bootstrap';
import { Edit3, CheckCircle2, Check ,PencilOff ,SquarePen,Lightbulb,BadgeAlert, X } from 'lucide-react';
import './productCreation.css';
import manual from "../../assets/manual.jpg"
import ai from "../../assets/ai.svg"

interface Props {
  show: boolean;
  onClose: () => void;
}

export default function ProductChooseModeModal({ show, onClose }: Props) {
  return (
    <Modal show={show} onHide={onClose} centered size="lg">
  
      <Modal.Body style={{ position: 'relative' }}>
        {/* Close button at top right */}
        <button
          onClick={onClose}
          className='position-absolute top-0 end-0 p-2 cursor-pointer'
          style={{border : 'none', background: 'none'}}
          aria-label="Close"
        >
          <X size={24} color="#666" />
        </button>

        <h5 className="text-center fw-bold mb-4 mt-2">
          How would you like to add your product?
        </h5>
        <p className='mt-2 text-center'>Choose the method that works best for you. Ai mode can automatically extract product<br/>
        information from images, while manual modes give you full control.</p>
        <div className="d-flex flex-column flex-md-row gap-3">
          
          {/* AI Mode */}
          <div className="pc-mode-card ">
            <div className='d-flex flex-column align-items-center'>

            <div >
              <img src={ai.src} alt=""
              width="22"
              height="22"/>
             
               
           
            </div>
            <div className="pc-mode-title">AI Mode</div>
            <p>Upload or capture a product image and let Ai <br/>automatically fill in all the details for you.</p>
            </div>
            <div className="pc-points">
              <p><Check size={16} color="green" className="me-1" /> Automatic product recognition</p>
              <p><Check size={16} color="green" className="me-1" /> OCR for packaged products</p>
              <p><Check size={16} color="green" className="me-1" /> Auto-filled descriptions</p>
              <p><Check size={16} color="green" className="me-1" /> Time-saving & accurate</p>
            </div>
            <div className='mb-3'>
              <div className="Ai-class">
                <Lightbulb size={16} color="black"/>
                <div>Recommended for most users</div>
              </div>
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
          <div className="pc-mode-card ">
            <div className='d-flex flex-column align-items-center'>

            <div >
              <img src={manual.src} alt=""
              width="22"
              height="22"/>
             
            </div>
            <div className="pc-mode-title">Manual Mode</div>
              <p>Fill in all product details yourself with complete <br/>control over every field and specifications.</p>
            </div>
            <div className="pc-points">
              <p><Check size={16} color="green" className="me-1" /> Complete control over details</p>
              <p><Check size={16} color="green" className="me-1" /> Custom product descriptions</p>
              <p><Check size={16} color="green" className="me-1" /> Perfect for unique products</p>
              <p><Check size={16} color="green" className="me-1" /> AI assisted descriptions available</p>
            </div>
         <div className='mb-3'>
              <div className="Ai-class">
                <BadgeAlert size={16} color="black"/>
                <div>Best for highly customized products</div>
              </div>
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
