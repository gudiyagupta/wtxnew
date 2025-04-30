'use client';

interface Props {
  isOpen: boolean;
}

const AskAi = ({ isOpen }: Props) => {
  return (
    <div>
      <button
        onClick={() => (window.location.href = '/ai-source')}
        className={`btn dropdown-toggle px-2 py-1 fw-normal text-dark fs-6`}
        type="button"
      >
        Ask AI
      </button>
    </div>
  );
};

export default AskAi;
