// import { Send } from 'lucide-react';
// import React, { useRef, useEffect } from 'react';
// import { Card, Badge } from 'react-bootstrap';
// import './alby.css';

// interface ProductFaq {
//   id: string;
//   question: string;
// }

// interface historyFaq {
//   question: string;
//   answer: string;
// }

// interface ProductDetailsWithFaqProps {
//   faqs: ProductFaq[];
//   selectedQuestion: string;
//   setSelectedQuestion: (q: string) => void;
//   handleSendQuestion: () => void;
//   chatHistory: historyFaq[];
//   loading:boolean
// }

// const ProductDetailsWithFaq: React.FC<ProductDetailsWithFaqProps> = ({
//   faqs,
//   selectedQuestion,
//   setSelectedQuestion,
//   handleSendQuestion,
//   chatHistory,
//   loading
// }) => {
//   const chatEndRef = useRef<HTMLDivElement>(null);
//   console.log("loading",loading)

//   // Scroll to bottom whenever chatHistory changes
//   useEffect(() => {
//     chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [chatHistory]);

//   return (
//     <Card className="p-4 shadow-sm border-0 rounded-3 ">
//       {/* Chat History */}
//       {chatHistory?.length > 0 && (
//         <div
//           className="chat-history mt-4"
//           style={{ maxHeight: '400px', overflowY: 'auto' }}
//         >
//           {chatHistory.map((chat, idx) => (
//             <div key={idx} className="chat-pair d-flex flex-column mb-3">
//               <div className="chat-bubble question align-self-end">
//                 <strong>{chat.question}</strong>
//               </div>
//               <div className="chat-bubble answer align-self-start ">
//                 {chat.answer}
//               </div>
//             </div>
//           ))}
//           <div ref={chatEndRef} />
//         </div>
//       )}

//       {/* FAQ Badges */}
//       <div className="mt-3 p-4">
//         {faqs.map((faq) => (
//           <Badge
//             key={faq.id}
//             pill
//             bg="light"
//             text="dark"
//             className="p-3 m-1 border"
//             style={{ cursor: 'pointer' }}
//             onClick={() => setSelectedQuestion(faq.question)}
//           >
//             {faq.question}
//           </Badge>
//         ))}
//       </div>

//       {/* Input */}
//       <form
//         className="research-input-container mt-4 mb-3 d-flex"
//         onSubmit={(e) => {
//           e.preventDefault();
//           handleSendQuestion();
//         }}
//       >
//         <input
//           type="text"
//           className="research-input flex-grow-1 me-2"
//           value={selectedQuestion}
//           onChange={(e) => setSelectedQuestion(e.target.value)}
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
import { Send } from 'lucide-react';
import React, { useRef, useEffect } from 'react';
import { Card, Badge, Spinner } from 'react-bootstrap';
import './alby.css';

interface ProductFaq {
  id: string;
  question: string;
}

interface historyFaq {
  question: string;
  answer: string;
}

interface ProductDetailsWithFaqProps {
  faqs: ProductFaq[];
  selectedQuestion: string;
  setSelectedQuestion: (q: string) => void;
  handleSendQuestion: () => void;
  chatHistory: historyFaq[];
  loading: boolean;
}

const ProductDetailsWithFaq: React.FC<ProductDetailsWithFaqProps> = ({
  faqs,
  selectedQuestion,
  setSelectedQuestion,
  handleSendQuestion,
  chatHistory,
  loading
}) => {
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever chatHistory changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  return (
    <Card className="p-4 shadow-sm border-0 rounded-3">
      {/* Chat History */}
      {chatHistory?.length > 0 && (
        <div
          className="chat-history mt-4"
          style={{ maxHeight: '400px', overflowY: 'auto' }}
        >
          {chatHistory.map((chat, idx) => (
            <div key={idx} className="chat-pair d-flex flex-column mb-3">
              <div className="chat-bubble question align-self-end">
                <strong>{chat.question}</strong>
              </div>
              <div className="chat-bubble answer align-self-start">
                {chat.answer}
              </div>
            </div>
          ))}
          {/* Loading indicator */}
          {loading && (
            <div className="chat-bubble answer align-self-start text-muted">
              <Spinner animation="border" size="sm" className="me-2" />
              Analyzing...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      )}

      {/* FAQ Badges */}
      <div className="mt-3 p-4">
        {faqs?.map((faq) => (
          <Badge
            key={faq.id}
            pill
            bg="light"
            text="dark"
            className="p-3 m-1 border"
            style={{ cursor: 'pointer' }}
            onClick={() =>{ setSelectedQuestion(faq.question);
             handleSendQuestion()}}
          >
            {faq.question}
          </Badge>
        ))}
      </div>

      {/* Input */}
      <form
        className="research-input-container mt-4 mb-3 d-flex"
        onSubmit={(e) => {
          e.preventDefault();
          handleSendQuestion();
        }}
      >
        <input
          type="text"
          className="research-input flex-grow-1 me-2"
          value={selectedQuestion}
          onChange={(e) => setSelectedQuestion(e.target.value)}
          placeholder="Ask any question about this product"
          disabled={loading} // optional: disable input while loading
        />
        <button type="submit" className="microphone-btn" disabled={loading}>
          <Send size={20} />
        </button>
      </form>
    </Card>
  );
};

export default ProductDetailsWithFaq;

