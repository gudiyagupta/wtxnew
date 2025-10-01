// // src/components/ProductDetailsWithFaq.tsx
// import { Send } from "lucide-react";
// import React from "react";
// import { Card, Badge} from "react-bootstrap";
// import './alby.css';

// interface ProductDetail {
//   title: string;
//   items: string[];
// }

// interface ProductFaq {
//   id: number;
//   question: string;
// }

// interface ProductDetailsWithFaqProps {
//   details: ProductDetail;
//   faqs: ProductFaq[];
// }

// const ProductDetailsWithFaq: React.FC<ProductDetailsWithFaqProps> = ({
//   details,
//   faqs,
// }) => {
//   return (
//     <Card className="p-4 shadow-sm border-0 rounded-3 mt-5">
 
   

//       <div className="mt-3 p-4">
//         {faqs.map((faq) => (
//           <Badge
//             key={faq.id}
//             pill
//             bg="light"
//             text="dark"
//             className="p-3 m-1 border"
//             style={{ cursor: "pointer" }}
//           >
//             {faq.question}
//           </Badge>
//         ))}
//       </div>

     
//         <form className="research-input-container mt-4 mb-3">
//         <input
//           type="text"
//           className="research-input"
//         //   value={followUpQuestion}
//         //   onChange={(e) => setFollowUpQuestion(e.target.value)}
//           placeholder="Ask any question about this product"
//         />
//         <button type="submit" className="microphone-btn">
//           <Send size={20} />
//         </button>
//       </form>
//     </Card>
//   );
// };

// export default ProductDetailsWithFaq;
import { Send } from "lucide-react";
import React from "react";
import { Card, Badge } from "react-bootstrap";
import './alby.css';

interface ProductDetail {
  title: string;
  items: string[];
}

interface ProductFaq {
  id: string;
  question: string;
}

interface ProductDetailsWithFaqProps {
  details: any;
  faqs: ProductFaq[];
  selectedQuestion: string;
  setSelectedQuestion: (q: string) => void;
  handleSendQuestion: () => void;
}

const ProductDetailsWithFaq: React.FC<ProductDetailsWithFaqProps> = ({
  details,
  faqs,
  selectedQuestion,
  setSelectedQuestion,
  handleSendQuestion,
}) => {
  return (
    <Card className="p-4 shadow-sm border-0 rounded-3 mt-5">
      <h5>{details.title}</h5>
      <ul>
        {details.items?.map((item: string, idx: number) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>

      <div className="mt-3 p-4">
        {faqs.map((faq) => (
          <Badge
            key={faq.id}
            pill
            bg="light"
            text="dark"
            className="p-3 m-1 border"
            style={{ cursor: "pointer" }}
            onClick={() => setSelectedQuestion(faq.question)}
          >
            {faq.question}
          </Badge>
        ))}
      </div>

      <form
        className="research-input-container mt-4 mb-3"
        onSubmit={(e) => {
          e.preventDefault();
          handleSendQuestion();
        }}
      >
        <input
          type="text"
          className="research-input"
          value={selectedQuestion}
          onChange={(e) => setSelectedQuestion(e.target.value)}
          placeholder="Ask any question about this product"
        />
        <button type="submit" className="microphone-btn">
          <Send size={20} />
        </button>
      </form>
    </Card>
  );
};

export default ProductDetailsWithFaq;

