import './index.css'

interface Banner {
  imageUrl: any;
  text: string;
  description?: string;
}

const Banner: React.FC<Banner> = ({ imageUrl, text, description }) => {
  return (
    <div className="position-relative text-white mt-14">
      <img src={imageUrl.src} alt="Banner" className="img-fluid w-100 object-fit-cover" height={356} />
      <div className="position-absolute top-50 banner-start translate-middle mt-4 w-50">
        <h2 className="text-white banner-text">{text}</h2>
        <p className="text-white">{description}</p>
      </div>
    </div>
  );
};

export default Banner;
