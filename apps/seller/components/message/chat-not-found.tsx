interface ChatNotFoundProps {
    onNewChat?: () => void;
  }
  
  const ChatNotFound: React.FC<ChatNotFoundProps> = ({ onNewChat }) => {
    return (
      <>
        <div className="d-flex h-50-custom justify-content-center align-items-center flex-column">
          <i className="bi bi-chat-dots text-muted mb-3" style={{ fontSize: '4rem' }}></i>
          <h2 className="text-center mb-3">No chat found.</h2>
          {onNewChat && (
            <button
              className="btn btn-dark btn-lg"
              onClick={onNewChat}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Start New Chat
            </button>
          )}
        </div>
      </>
    );
  };
  export default ChatNotFound
