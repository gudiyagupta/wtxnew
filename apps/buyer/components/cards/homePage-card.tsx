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
    <div className="home-card position-relative overflow-hidden shadow-sm">
      {/* Image */}
      <Image src={image} alt={title} className="img-fluid w-100 home-card-img" />

      {/* Always-visible bottom title bar */}
      <div className="home-card-title position-absolute start-0 bottom-0 w-100 p-3 d-flex align-items-end justify-content-between">
        <h5 className="text-white mb-1 fw-bold">{title}</h5>
        <i className="bi bi-arrow-up-right text-white"></i>
      </div>

      {/* Hover overlay with description and button */}
      <div className="home-card-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-between p-3">
        <div className="d-flex justify-content-between align-items-start">
          {/* <h5 className="text-white fw-bold mb-0">{title}</h5> */}
          {/* <i className="bi bi-arrow-up-right text-white"></i> */}
        </div>
        <div>
          <p className="text-white mb-3 small">{description}</p>
          <a href={buttonLink} className="btn btn-light btn-sm px-3 text-dark rounded-pill">
            {buttonText}
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomePageCard;
