import { Star } from "lucide-react"; // icon
import "./bestmatch.css"

interface LabelProps {
  type: "best" | "second" | "third";
  text: string;
}

const MatchLabel: React.FC<LabelProps> = ({ type, text }) => {
  const getClass = () => {
    switch (type) {
      case "best":
        return "badge-best";
      case "second":
        return "badge-second";
      case "third":
        return "badge-third";
      default:
        return "badge-default";
    }
  };

  return (
    <span className={`match-badge ${getClass()}`}>
      <Star size={14} fill="white" stroke="white" className="me-1" />
      {text}
    </span>
  );
};

export default MatchLabel;
