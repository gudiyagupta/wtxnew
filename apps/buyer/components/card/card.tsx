import Link from 'next/link';
import styles from './card.module.css';

/* eslint-disable */

interface CardProps {
  imageUrl: string;
  category?: string;
  title?: string;
  rating?: number;
  price?: string|number;
  originalPrice?: number|string;
  badgeText?: string;
  discount?: string;
  priceRange?: string;
  id?:string;
}

export function Card ({
  imageUrl,
  category,
  title,
  rating,
  price,
  originalPrice,
  badgeText,
  discount,
  priceRange,
  id
}: CardProps){
  return (
    <div className="col">
      <div className="card cursor-pointer">
        <Link href={`/app/products/${id}`}>
        <div className="card-body">
          {/* badge */}
          <div className="text-center position-relative">
          <div className=" position-absolute top-0 start-0 d-flex gap-1">
            <span className="badge bg-success">{discount}</span>
            <span className="badge bg-danger">{badgeText}</span>
          </div>
              <img src={imageUrl} alt="Product" className="mb-3 img-fluid" />
          </div>
          {/* heading */}
          <div className="text-small mb-1">
            <a href="#!" className="text-decoration-none text-muted">
              <small>{category}</small>
            </a>
          </div>
          <h2 className="fs-6">
            <p  className="text-inherit text-decoration-none text-primary">
              {title}
            </p>
          </h2>
          {rating && <div className="text-warning">
            {/* rating */}
            <small>
              {[1, 2, 3, 4, 5].map((star, index) => (
                <i key={index} className={`bi bi-star${rating >= star ? '-fill' : ''}`}/>
              ))}
            </small>{' '}
          </div>}
          <div className="d-flex justify-content-between mt-4">
            {priceRange ? 
            <div>
              <span className="text-dark">{priceRange}</span>{' '}
            </div>
            :<div>
              <span className="text-dark">${price}</span>{' '}
              {originalPrice && <span className="text-decoration-line-through text-muted">
                ${originalPrice}
              </span>}
            </div>}
          </div>
        </div>
        </Link>
      </div>
    </div>
  );
};

export default Card;