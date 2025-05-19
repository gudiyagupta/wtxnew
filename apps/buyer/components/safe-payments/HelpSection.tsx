import { HelpCard } from './ui/HelpCard';
import './safePayments.css';
import { log } from 'console';

interface HelpSectionProps {
  title: string;
  bottomText?: string;
  helpCards: {
    iconSrc: string;
    title: string;
    linkText: string;
    redirection: any;
  }[];
}

export const HelpSection: React.FC<HelpSectionProps> = ({
  title,
  bottomText,
  helpCards,
}) => {
  return (
    <section className="help-section">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <h2 className="text-white">{title}</h2>
          </div>
        </div>

        <div className="help-cards-container">
          {helpCards?.map((card, index) => (
            <HelpCard
              key={index}
              iconSrc={card.iconSrc}
              title={card.title}
              linkText={card.linkText}
              redirection={card.redirection}
            />
          ))}
        </div>

        <div className="row mt-4">
          <div className="col-12">
            <p>{bottomText}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
