'use client';

import { TRANSX_URL } from "apps/buyer/constants/env";

interface Props {
  isOpen: boolean;
}

const Gox = ({ isOpen }: Props) => {
  return (
    <div>
      <button
        onClick={()=>
           window.location.href = `${TRANSX_URL}` 
        }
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
