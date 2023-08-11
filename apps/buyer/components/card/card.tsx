import styles from './card.module.css';

/* eslint-disable-next-line */

interface CardProps {
  imageUrl: string;
  category?: string;
  title: string;
  rating?: number;
  price?: number;
  originalPrice?: number;
  badgeText?: string;
  discount?: string;
  priceRange?: string;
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
  priceRange
}: CardProps){
  return (
    <div className="col">
      <div className="card card-product">
        <div className="card-body">
          {/* badge */}
          <div className="text-center position-relative">
          <div className=" position-absolute top-0 start-0 d-flex gap-1">
            <span className="badge bg-success">{discount}</span>
            <span className="badge bg-danger">{badgeText}</span>
          </div>
            <a href="shop-single.html">
              <img src={imageUrl} alt="Product" className="mb-3 img-fluid" />
            </a>
          </div>
          {/* heading */}
          <div className="text-small mb-1">
            <a href="#!" className="text-decoration-none text-muted">
              <small>{category}</small>
            </a>
          </div>
          <h2 className="fs-6">
            <a href="shop-single.html" className="text-inherit text-decoration-none">
              {title}
            </a>
          </h2>
          {rating && <div className="text-warning">
            {/* rating */}
            <small>
              {[1, 2, 3, 4, 5].map((star, index) => (
                <i key={index} className={`bi bi-star${rating >= star ? '-fill' : ''}`}/>
              ))}
            </small>{' '}
            <span className="text-muted small">{rating} (89)</span>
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
      </div>
    </div>
  );
};

export default Card;