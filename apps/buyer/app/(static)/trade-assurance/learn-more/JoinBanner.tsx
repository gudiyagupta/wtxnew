// third party
import Image, { StaticImageData } from 'next/image';

interface JoinBannerProps {
  imageUrl: string | StaticImageData;
  title: string;
  subTitle: string;
  btnText: string;
}

const JoinBanner: React.FC<JoinBannerProps> = ({
  imageUrl,
  title,
  subTitle,
  btnText,
}) => {
  return (
    <section className="position-relative w-100">
      <Image
        src={imageUrl}
        alt="Agricultural produce market"
        className="w-100 h-300 object-fit-cover"
        style={{ height: '300px' }}
      />
      <div
        className="position-absolute top-0 start-0 bottom-0 end-0 d-flex flex-column align-items-center justify-content-center text-white text-center px-4"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      >
        <h2
          className="fw-bold mx-auto mb-2 text-white"
          style={{ maxWidth: '768px' }}
        >
          {title}
        </h2>
        <p className="fs-4 mb-4">{subTitle}</p>
        {/* <button
          className="bg-white text-dark hover-bg-light rounded border-0 px-4 py-2"
          style={{ color: "#011E2B" }}
          //   size="lg"
        >
          {btnText}
        </button> */}
      </div>
    </section>
  );
};

export default JoinBanner;
