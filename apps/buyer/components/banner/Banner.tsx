import React from 'react';
interface Banner {
  imageUrl: any;
  text: string;
}

const Banner: React.FC<Banner> = ({ imageUrl, text }) => {
  return (
    <div className="position-relative text-white mt-14">
      <img src={imageUrl.src} alt="Banner" className="img-fluid w-100" />
      <div className="position-absolute top-50 banner-start translate-middle mt-4 w-50">
        <h2 className="text-white banner-text">{text}</h2>
      </div>
    </div>
  );
};

export default Banner;
