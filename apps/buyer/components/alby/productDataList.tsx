// import { Send } from 'lucide-react';
// import React, { useEffect, useRef, useState } from 'react';
// import { Card, Badge, Spinner } from 'react-bootstrap';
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
//   handleSendQuestion: (question?: string, fromBadge?: boolean) => void;
//   chatHistory: historyFaq[];
//   loading: boolean;
// }

// const ProductDetailsWithFaq: React.FC<ProductDetailsWithFaqProps> = ({
//   faqs,
//   handleSendQuestion,
//   chatHistory,
//   loading,
// }) => {
//   const [inputValue, setInputValue] = useState('');
//   const [isBadgeQuestion, setIsBadgeQuestion] = useState(false);

//   // ✅ Reference to chat container (not end div)
//   const chatContainerRef = useRef<HTMLDivElement | null>(null);
//   const hasMounted = useRef(false);
// console.log("faqs",faqs)
//   // ✅ Scroll chat container, not the entire card
//   useEffect(() => {
//     if (hasMounted.current && chatContainerRef.current) {
//       const container = chatContainerRef.current;
//       container.scrollTo({
//         top: container.scrollHeight,
//         behavior: 'smooth',
//       });
//     } else {
//       hasMounted.current = true;
//     }
//   }, [chatHistory]);

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!inputValue.trim()) return;

//     handleSendQuestion(inputValue.trim(), false);
//     setInputValue('');
//     setIsBadgeQuestion(false);
//   };

//   const handleBadgeClick = async (question: string) => {
//     setInputValue(question);
//     setIsBadgeQuestion(true);
//     try {
//       await handleSendQuestion(question, true);
//     } finally {
//       setInputValue('');
//       setIsBadgeQuestion(false);
//     }
//   };

//   return (
//     <Card className="p-4 shadow-sm border-0 rounded-3">
//       {/* ✅ Chat History (scrollable area) */}
//       <div
//         ref={chatContainerRef}
//         className="chat-history mt-4"
//         style={{ maxHeight: '400px', overflowY: 'auto' }}
//       >
//         {chatHistory.map((chat, idx) => (
//           <div key={idx} className="chat-pair d-flex flex-column mb-3">
//             <div className="chat-bubble question align-self-end">
//               <strong>{chat.question}</strong>
//             </div>
//             <div className="chat-bubble answer align-self-start">{chat.answer}</div>
//           </div>
//         ))}
//       </div>

//       {/* FAQ Badges */}
//       <div className="mt-3 p-4">
//         {faqs?.map((faq) => (
//           <Badge
//             key={faq.id}
//             pill
//             bg="light"
//             text="dark"
//             className="p-3 m-1 border"
//             style={{ cursor: 'pointer' }}
//             onClick={() => handleBadgeClick(faq.question)}
//           >
//             {faq.question}
//           </Badge>
//         ))}
//       </div>

//       {/* Loader */}
//       {loading && (
//         <div
//           className="text-muted small mb-2 d-flex align-items-center"
//           style={{ marginLeft: '5px' }}
//         >
//           <Spinner animation="border" size="sm" className="me-2" />
//           Analyzing...
//         </div>
//       )}

//       {/* Input */}
//       <form
//         className="research-input-container mt-2 mb-3 d-flex"
//         onSubmit={handleSubmit}
//       >
//         <input
//           type="text"
//           className="research-input flex-grow-1 me-2"
//           value={inputValue}
//           onChange={(e) => setInputValue(e.target.value)}
//           placeholder="Ask any question about this product"
//           disabled={loading || isBadgeQuestion}
//         />
//         <button
//           type="submit"
//           className="microphone-btn"
//           disabled={loading || !inputValue.trim()}
//         >
//           <Send size={20} />
//         </button>
//       </form>
//     </Card>
//   );
// };

// export default ProductDetailsWithFaq;
import { Send } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Card, Badge, Spinner } from 'react-bootstrap';
import './alby.css';

interface ProductFaq {
  id: string;
  question: string;
  answer?: string;
}

interface historyFaq {
  question: string;
  answer: string;
}

interface ProductDetailsWithFaqProps {
  faqs: ProductFaq[];
  handleSendQuestion: (question?: string, fromBadge?: boolean) => void;
  chatHistory: historyFaq[];
  loading: boolean;
}

const ProductDetailsWithFaq: React.FC<ProductDetailsWithFaqProps> = ({
  faqs,
  handleSendQuestion,
  chatHistory,
  loading,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isBadgeQuestion, setIsBadgeQuestion] = useState(false);
  const [localChat, setLocalChat] = useState<historyFaq[]>([]);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const hasMounted = useRef(false);

  // ✅ Merge chatHistory updates instead of replacing them
  useEffect(() => {
    if (chatHistory.length > 0) {
      setLocalChat((prev) => {
        const lastLocal = prev[prev.length - 1];
        const lastExternal = chatHistory[chatHistory.length - 1];

        // Avoid duplicate if same last message
        if (
          lastLocal &&
          lastExternal &&
          lastLocal.question === lastExternal.question &&
          lastLocal.answer === lastExternal.answer
        ) {
          return prev;
        }

        return [...prev, ...chatHistory.filter(
          (item) => !prev.some(
            (p) => p.question === item.question && p.answer === item.answer
          )
        )];
      });
    }
  }, [chatHistory]);

  // ✅ Scroll chat container, not the whole card
  useEffect(() => {
    if (hasMounted.current && chatContainerRef.current) {
      const container = chatContainerRef.current;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    } else {
      hasMounted.current = true;
    }
  }, [localChat]);

  // ✅ Manual question submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    handleSendQuestion(inputValue.trim(), false);
    setInputValue('');
    setIsBadgeQuestion(false);
  };

  // ✅ When badge is clicked
  const handleBadgeClick = async (faq: ProductFaq) => {
    const { question, answer } = faq;

    // If FAQ already has an answer, append it locally
    if (answer) {
      setLocalChat((prev) => [...prev, { question, answer }]);
      return;
    }

    // Otherwise, trigger API
    setInputValue(question);
    setIsBadgeQuestion(true);

    try {
      await handleSendQuestion(question, true);
    } finally {
      setInputValue('');
      setIsBadgeQuestion(false);
    }
  };

  return (
    <Card className="p-4 shadow-sm border-0 rounded-3">
      {/* ✅ Chat History */}
      <div
        ref={chatContainerRef}
        className="chat-history mt-4"
        style={{ maxHeight: '400px', overflowY: 'auto' }}
      >
        {localChat.map((chat, idx) => (
          <div key={idx} className="chat-pair d-flex flex-column mb-3">
            <div className="chat-bubble question align-self-end">
              <strong>{chat.question}</strong>
            </div>
            <div className="chat-bubble answer align-self-start">{chat.answer}</div>
          </div>
        ))}
      </div>

      {/* ✅ FAQ Badges */}
      <div className="mt-3 p-4">
        {faqs?.map((faq) => (
          <Badge
            key={faq.id}
            pill
            bg="light"
            text="dark"
            className="p-3 m-1 border"
            style={{ cursor: 'pointer' }}
            onClick={() => handleBadgeClick(faq)}
          >
            {faq.question}
          </Badge>
        ))}
      </div>

      {/* ✅ Loader */}
      {loading && (
        <div
          className="text-muted small mb-2 d-flex align-items-center"
          style={{ marginLeft: '5px' }}
        >
          <Spinner animation="border" size="sm" className="me-2" />
          Analyzing...
        </div>
      )}

      {/* ✅ Input */}
      <form
        className="research-input-container mt-2 mb-3 d-flex"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          className="research-input flex-grow-1 me-2"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask any question about this product"
          disabled={loading || isBadgeQuestion}
        />
        <button
          type="submit"
          className="microphone-btn"
          disabled={loading || !inputValue.trim()}
        >
          <Send size={20} />
        </button>
      </form>
    </Card>
  );
};

export default ProductDetailsWithFaq;
