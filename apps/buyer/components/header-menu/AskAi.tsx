'use client';

interface Props {
  isOpen: boolean;
}

const AskAi = ({ isOpen }: Props) => {
  return (
    <div>
      <button
        onClick={() => (window.location.href = '/ai-source')}
        className={`btn ai-button-bg text-white dropdown-toggle px-2 py-1 fw-bold fs-6`}
        type="button"
      >
        AskAi
      </button>
    </div>
  );
};

export default AskAi;
