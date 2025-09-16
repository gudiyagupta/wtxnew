import Image, { StaticImageData } from 'next/image';
// custom
import { STEP1_ICON, STEP2_ICON, STEP3_ICON } from 'apps/buyer/assets';
interface ProcessStepProps {
  iconSrc: string | StaticImageData;
  title: string;
  description: string;
}

const ProcessStep: React.FC<ProcessStepProps> = ({
  iconSrc,
  title,
  description,
}) => {
  return (
    <div className="flex min-w-60 gap-[18px] flex-wrap grow shrink w-[438px] my-auto rounded-[0px_0px_0px_0px] max-md:max-w-full">
      <Image
        src={iconSrc}
        alt={`${title} icon`}
        className="aspect-[1] object-contain w-[54px] shrink-0 rounded-[27px]"
      />
      <div className="grow shrink-0 basis-0 w-fit mt-3 max-md:max-w-full">
        <h3 className="text-[rgba(1,30,43,1)] text-2xl font-bold leading-none max-md:max-w-full">
          {title}
        </h3>
        <p className="text-[rgba(130,130,130,1)] text-base font-semibold leading-6 mt-2 max-md:max-w-full">
          {description}
        </p>
      </div>
    </div>
  );
};

const SafeguardProcess: React.FC = () => {
  return (
    <section className="bg-white d-flex flex-column align-items-center justify-content-center py-5 px-4 my-10">
      <div className="w-100 max-w-75 text-center">
        <h2 className="text-dark fs-2 fw-bold">
          How We Safeguard Your Agricultural Purchases
        </h2>
        <p className="text-secondary fs-5 fw-semibold mt-3">
          World TradeX Protection simplifies and secures global agricultural
          trade. Here’s how it works:
        </p>
      </div>

      <div className="d-flex flex-wrap justify-content-center mt-5">
        <div className="d-flex flex-wrap gap-3 align-items-start w-50">
          <Image
            src={STEP1_ICON}
            alt="Place a Secure Order icon"
            className="rounded-circle"
            width={54}
            height={54}
          />
          <div>
            <h3 className="text-dark fs-4 fw-bold">Place a Secure Order</h3>
            <p className="text-secondary fs-6 fw-semibold mt-2">
              Discuss and finalize an order with a verified supplier on our
              platform.
            </p>
          </div>
        </div>

        <div className="d-flex gap-3 align-items-start w-50">
          <Image
            src={STEP2_ICON}
            alt="Pay Safely Through Our Platform icon"
            className="rounded-circle"
            width={54}
            height={54}
          />
          <div>
            <h3 className="text-dark fs-4 fw-bold">
              Pay Safely Through Our Platform
            </h3>
            <p className="text-secondary fs-6 fw-semibold mt-2">
              Choose from multiple online payment methods or make a bank
              transfer securely.
            </p>
          </div>
        </div>
      </div>

      <div className="d-flex gap-3 align-items-start mt-4 ">
        <Image
          src={STEP3_ICON}
          alt="Funds Held in Escrow icon"
          className="rounded-circle"
          width={54}
          height={54}
        />
        <div>
          <h3 className="text-dark fs-4 fw-bold">Funds Held in Escrow</h3>
          <p className="text-secondary fs-6 fw-semibold mt-2">
            Your payment is held securely and released only when you confirm
            product quality upon delivery.
          </p>
        </div>
      </div>

      <figure className="mt-5 text-center px-18">
        <img
          src="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/053f800cab89e72a47d0f188a4d29953290e4cb2?placeholderIfAbsent=true"
          alt="Trade assurance process diagram"
          className="img-fluid"
        />
        <figcaption className="d-flex justify-content-between mt-3 fs-5 fw-bold mx-8">
          <span>The Buyer</span>
          <span className="text-primary ms-4">Trade Assurance</span>
          <span>The Supplier</span>
        </figcaption>
      </figure>
    </section>
  );
};

export default SafeguardProcess;
