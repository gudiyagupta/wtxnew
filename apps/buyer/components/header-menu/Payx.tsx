'use client';

interface Props {
  isOpen: boolean;
}

const PAYX_NAVIGATE_URL = 'https://laborx.worldtradex.com/';

const PayX = ({ isOpen }: Props) => {
  return (
    <div>
      <button
        onClick={() => window.open(PAYX_NAVIGATE_URL, '_blank', 'noopener')}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle px-2 py-1 fw-bold fs-6`}
        type="button"
      >
        LaborX
      </button>
    </div>
  );
};

export default PayX;
