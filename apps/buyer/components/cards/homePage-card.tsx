import Image, { StaticImageData } from 'next/image';
import React from 'react';

interface CardProps {
  image: StaticImageData;
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
}

const HomePageCard: React.FC<CardProps> = ({
  image,
  title,
  description,
  buttonText,
  buttonLink,
}) => {
  return (
    <div className="card shadow-sm">
      <div className="card-img-top overflow-hidden">
        <Image src={image} alt={title} className="img-fluid w-100" />
      </div>
      <div className="mt-2">
        <h5 className=" mt-2 fs-4">{title}</h5>
        <p className="mt-3">{description}</p>
        <div className="mt-3">
          <a href={buttonLink} className="btn btn-dark px-10 py-3">
            {buttonText}
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomePageCard;
