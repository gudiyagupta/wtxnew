import {  Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Card, Spinner } from 'react-bootstrap';
import './alby.css';
import { FaPaperPlane } from 'react-icons/fa6';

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

  // ✅ Your original Merge logic preserved
  useEffect(() => {
    if (chatHistory.length > 0) {
      setLocalChat((prev) => {
        const lastExternal = chatHistory[chatHistory.length - 1];

        // Replace a pending (empty-answer) placeholder for the same question,
        // or skip if an identical entry already exists.
        const newItems = chatHistory.filter((item) => {
          const exactMatch = prev.some(
            (p) => p.question === item.question && p.answer === item.answer
          );
          if (exactMatch) return false;

          // If we have a placeholder with empty answer for this question, we
          // will replace it below instead of appending.
          return true;
        });

        if (newItems.length === 0) return prev;

        // Replace placeholder entries (answer === '') with the real answer.
        const updated = prev.map((p) => {
          if (p.answer === '') {
            const match = newItems.find((item) => item.question === p.question);
            if (match) return match;
          }
          return p;
        });

        // Append any items that didn't replace a placeholder.
        const replacedQuestions = new Set(
          prev.filter((p) => p.answer === '').map((p) => p.question)
        );
        const toAppend = newItems.filter((item) => !replacedQuestions.has(item.question));

        return [...updated, ...toAppend];
      });
    }
  }, [chatHistory]);

  // ✅ Your original Scroll logic preserved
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const question = inputValue.trim();
    // Show the question immediately while the answer loads.
    setLocalChat((prev) => [...prev, { question, answer: '' }]);
    handleSendQuestion(question, false);
    setInputValue('');
    setIsBadgeQuestion(false);
  };

  const handleBadgeClick = async (faq: ProductFaq) => {
    const { question, answer } = faq;

    if (answer) {
      setLocalChat((prev) => [...prev, { question, answer }]);
      return;
    }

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
    <Card className="faq-card-container">
      {/* Chat History Section */}
      <div
        ref={chatContainerRef}
        className="chat-history mt-2"
      >
        {localChat.map((chat, idx) => (
          <div key={idx} className="chat-pair">
            <div className="chat-bubble question">
              {chat.question}
            </div>
            {chat.answer && (
              <div className="chat-bubble answer">
                {chat.answer}
              </div>
            )}
          </div>
        ))}
        
        {loading && (
          <div className="text-muted small mb-3 d-flex align-items-center" style={{ marginLeft: '5px' }}>
            <Spinner animation="border" size="sm" className="me-2" />
            Analyzing...
          </div>
        )}
      </div>

      {/* Suggested Prompts with Icon and Radius */}
      <div className="badge-container">
        {faqs?.map((faq) => (
          <div
            key={faq.id}
            className="faq-badge-custom"
            onClick={() => handleBadgeClick(faq)}
          >
            <Sparkles size={14} 
            className="prompt-icon" fill='black'/>
            <span style={{fontWeight:"bold", color:"black"}}>{faq.question}</span>
          </div>
        ))}
      </div>

      {/* Input Section with Dark Send Icon */}
      <hr />
      <form
        className="research-input-container d-flex"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          className="flex-grow-1  research-input"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask any question about this product"
          disabled={loading || isBadgeQuestion}
          style={{border:"none", outline:"none",}}
        />
        <button
          type="submit"
          className="send-btn-dark"
          disabled={loading || !inputValue.trim()}
        >
          <FaPaperPlane fill='white' className="ai_btn"size={18} />
        </button>
      </form>
    </Card>
  );
};

export default ProductDetailsWithFaq;
