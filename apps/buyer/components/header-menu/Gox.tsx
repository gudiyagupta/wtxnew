'use client';
interface Props {
  isOpen: boolean;
  onToggle: () => void;
}

const Gox = ({ isOpen, onToggle }: Props) => {
  return (
    <div>
      <button
        onClick={onToggle}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle px-2 py-1 fw-normal fs-6`}
        type="button"
      >
        GoX
      </button>
    </div>
  );
};

export default Gox;
