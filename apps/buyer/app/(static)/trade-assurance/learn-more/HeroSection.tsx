import React from "react";

const HeroSection: React.FC = () => {
  return (
    <header className="flex flex-col relative min-h-[356px] w-full overflow-hidden text-[50px] text-white font-bold justify-center px-20 py-[87px] max-md:max-w-full max-md:text-[40px] max-md:px-5">
      <img
        src="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/0b8478a73b9c9c5f8f1f9c758f84bce79ceaec84?placeholderIfAbsent=true"
        alt="Agricultural field background"
        className="absolute h-full w-full object-cover inset-0"
      />
      <h1 className="text-white relative w-[790px] max-w-full px-6 max-md:max-w-full max-md:text-[40px] max-md:px-5">
        Secure Your Agricultural Purchases from Order to Delivery
      </h1>
    </header>
  );
};

export default HeroSection;