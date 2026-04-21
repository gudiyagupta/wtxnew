import React from 'react';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
/* eslint-disable-next-line */
export interface ModalProps {
  children?: React.ReactNode;
  button?: JSX.Element;
  open?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
  contentStyle?: React.CSSProperties;
  overlayStyle?: React.CSSProperties;
  contentClassName?: string;
}

export function Modal(props: ModalProps) {
  const customContentStyle = {
    width: 'revert-layer',
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    zIndex: 1000001,
  };
  const customOverlayStyle = {
    background: 'rgba(17, 24, 39, 0.45)',
    zIndex: 1000000,
  };

  const openModal = () => {
    props.setIsOpen?.(true);
  };

  const handleModalClose = () => {
    props.setIsOpen?.(false); // Close the modal and update the state
  };

  return (
    <>
      {props.button && React.cloneElement(props.button, { onClick: openModal })}
      <Popup
        open={props.open}
        modal
        lockScroll
        closeOnDocumentClick
        contentStyle={{ ...customContentStyle, ...(props.contentStyle || {}) }}
        overlayStyle={{ ...customOverlayStyle, ...(props.overlayStyle || {}) }}
        className={props.contentClassName}
        onClose={handleModalClose}
      >
        {props.children}
      </Popup>
    </>
  );
}

export default Modal;
