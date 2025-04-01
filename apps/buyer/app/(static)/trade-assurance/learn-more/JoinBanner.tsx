import { TRASH_COVER2 } from "apps/buyer/assets";
import Image from "next/image";
import React from "react";
// import { Button } from "@/components/ui/button";

const JoinBanner: React.FC = () => {
  return (
    <section className="relative w-full">
      <Image
        src={TRASH_COVER2}
        alt="Agricultural produce market"
        className="w-full h-[300px] object-cover"
      />
      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white text-center px-4">
        <h2 className="text-white text-4xl font-bold max-w-3xl leading-tight mb-2">
          Join Thousands of Buyers Benefiting from WorldTradeX Protection!
        </h2>
        <p className="text-xl mb-8">Grow your agribusiness with confidence</p>
        <button 
          className="bg-white text-[#011E2B] hover:bg-gray-100 rounded p-2 border-0" 
        //   size="lg"
        >
          Explore Secure Purchasing Today!
        </button>
      </div>
    </section>
  );
};

export default JoinBanner;
