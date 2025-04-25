import Star from '../star/star';

interface BusinessCardProps {
  name: string;
  rating: number;
  phone: string;
}

const BusinessCard = ({ name, rating, phone }: BusinessCardProps) => {
  return (
    <div className="card mb-3 shadow-sm">
      <div className="card-body d-flex justify-content-between align-items-center flex-wrap">
        <div>
          <h5 className="card-title">{name}</h5>
          <Star rating={rating} maxRating={5} />
        </div>
        <a
          href={`tel:${phone}`}
          className="text-decoration-none text-primary d-flex align-items-center"
        >
          <i className="bi bi-telephone-fill me-2"></i>
          {phone}
        </a>
      </div>
    </div>
  );
};

export default BusinessCard;
