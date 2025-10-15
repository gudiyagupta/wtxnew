import { Send } from 'lucide-react';
import React, { useState } from 'react';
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

  // Handle manual submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    handleSendQuestion(inputValue.trim(), false);
    setInputValue('');
    setIsBadgeQuestion(false);
  };

  // Handle badge click
const handleBadgeClick = async (question: string) => {
  setInputValue(question);
  setIsBadgeQuestion(true); // disable input while processing

  try {
    await handleSendQuestion(question, true); // wait for API call
  } finally {
    setInputValue('');      // clear input after response
    setIsBadgeQuestion(false); // re-enable input
  }
};


  return (
    <Card className="p-4 shadow-sm border-0 rounded-3">
      {/* Chat History */}
      <div className="chat-history mt-4" style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {chatHistory.map((chat, idx) => (
          <div key={idx} className="chat-pair d-flex flex-column mb-3">
            <div className="chat-bubble question align-self-end">
              <strong>{chat.question}</strong>
            </div>
            <div className="chat-bubble answer align-self-start">{chat.answer}</div>
          </div>
        ))}
      </div>
           <div className="mt-3 p-4">
        {faqs?.map((faq) => (
          <Badge
            key={faq.id}
            pill
            bg="light"
            text="dark"
            className="p-3 m-1 border"
            style={{ cursor: 'pointer' }}
            onClick={() => handleBadgeClick(faq.question)}
          >
            {faq.question}
          </Badge>
        ))}
      </div>

      {/* Loader above input */}
      {loading && (
        <div className="text-muted small mb-2 d-flex align-items-center"
        style={{marginLeft:"5px"}}>
          <Spinner animation="border" size="sm" className="me-2" />
          Analyzing...
        </div>
      )}

      {/* Input */}
      <form className="research-input-container mt-2 mb-3 d-flex" onSubmit={handleSubmit}>
        <input
          type="text"
          className="research-input flex-grow-1 me-2"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask any question about this product"
          disabled={loading || isBadgeQuestion} // disable for badge question while processing
        />
        <button type="submit" className="microphone-btn" disabled={loading || !inputValue.trim()}>
          <Send size={20} />
        </button>
      </form>

      {/* FAQ Badges */}
 
    </Card>
  );
};

export default ProductDetailsWithFaq;
