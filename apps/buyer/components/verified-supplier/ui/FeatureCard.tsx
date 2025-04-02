interface FeatureCardProps {
  iconSrc: string;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  iconSrc,
  title,
  description,
}) => {
  return (
    <div
      className="card border flex-1 h-100 rounded border border-dark p-0"
      style={{ maxWidth: '273px', backgroundColor: 'rgba(242, 249, 255, 1)' }}
    >
      <div className="card-body p-6">
        <img src={iconSrc} alt={`${title} icon`} />
        <div className="w-full mt-5">
          <h3
            className="card-title font-bold"
            style={{ fontSize: '20px', color: '#253D4E' }}
          >
            {title}
          </h3>
          <p
            className="font-semibold leading-7 mt-5"
            style={{ fontSize: '16px' }}
          >
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FeatureCard;
