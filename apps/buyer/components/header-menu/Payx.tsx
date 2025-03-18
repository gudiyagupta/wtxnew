'use client';
interface Props {
  isOpen: boolean;
  onToggle: () => void;
}

const Payx = ({ isOpen, onToggle }: Props) => {
  return (
    <div>
      <button
        onClick={()=>{
            return
        }}
        className="btn btn-link text-primary dropdown-toggle px-2 py-2 text-decoration-none fw-normal"
        type="button"
      >
        PayX
      </button>
    </div>
  );
};

export default Payx;
