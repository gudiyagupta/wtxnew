'use client';
interface Props {
  isOpen: boolean;
  onToggle: () => void;
}

const Gox = ({ isOpen, onToggle }: Props) => {
  return (
    <div>
      <button
        onClick={() => {
          return
        }}
        className="btn btn-link text-primary dropdown-toggle px-2 py-2 text-decoration-none fw-normal"
        type="button"
      >
        GoX
      </button>
    </div>
  );
};

export default Gox;
