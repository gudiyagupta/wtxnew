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
    <section className="relative w-full">
      <Image
        src={imageUrl}
        alt="Agricultural produce market"
        className="w-full h-[300px] object-cover"
      />
      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white text-center px-4">
        <h2 className="text-white text-4xl font-bold max-w-3xl leading-tight mb-2">
          {title}
        </h2>
        <p className="text-xl mb-8">{subTitle}</p>
        <button
          className="bg-white text-[#011E2B] hover:bg-gray-100 rounded p-2 border-0"
          //   size="lg"
        >
          {btnText}
        </button>
      </div>
    </section>
  );
};

export default JoinBanner;
