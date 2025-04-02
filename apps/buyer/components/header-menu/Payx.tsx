'use client';

import { useRouter } from "next/navigation";

interface Props {
  isOpen: boolean;
}

const Payx = ({ isOpen }: Props) => {
  const router=useRouter()
  return (
    <div>
      <button
        // onClick={()=>{
        //   window.location.href="/payx"
        // }}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle px-2 py-1 fw-normal fs-6`}
        type="button"
      >
        PayX
      </button>
    </div>
  );
};

export default Payx;
