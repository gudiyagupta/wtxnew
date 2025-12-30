import { useState, useCallback } from 'react';
import './chat-sidebar.css';

// Custom debounce function
export const debounce = (func: Function, delay: number) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: any) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

interface ChatSearchProps {
  chatList: any[];
  setSearchChatList: (chats: any[]) => void;
  setSearchChat: (value: string) => void;
  onNewChat?: () => void;
}

const ChatSidebarSearch: React.FC<ChatSearchProps> = ({
  chatList,
  setSearchChatList,
  setSearchChat,
  onNewChat,
}) => {
  const [searchChatLocal, setSearchChatLocal] = useState('');

  const handleSearch = useCallback(
    debounce((query: string) => {
      const filteredChats = chatList.filter((chat) =>
        chat.receiverUser?.fullName.toLowerCase().includes(query.toLowerCase())
      );
      setSearchChatList(filteredChats);
    }, 300),
    [chatList, setSearchChatList]
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchChatLocal(query);
    setSearchChat(query);
    handleSearch(query);
  };

  return (
    <div className="chat-sidebar-search-container">
      {/* Messages Header with Unread Count */}
      <div className="messages-header d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <h4 className="mb-0 fw-bold">Messages</h4>
          {chatList.reduce((total, chat) => total + (chat.unreadCount?.seller || 0), 0) > 0 && (
            <span className="badge bg-danger rounded-pill ms-2">
              {String(chatList.reduce((total, chat) => total + (chat.unreadCount?.seller || 0), 0)).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>

      {/* Search Bar with Filter and New Chat Button */}
      <div className="d-flex align-items-center gap-2 mb-3">
        <div className="flex-grow-1 position-relative">
          <i className="bi bi-search position-absolute" style={{ left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#6c757d', zIndex: 10 }}></i>
          <input
            className="form-control ps-5"
            placeholder="Search by Name"
            aria-label="Search"
            type="search"
            value={searchChatLocal}
            onChange={handleChange}
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            style={{ paddingLeft: '40px' }}
          />
        </div>
        {/* <select className="form-select" style={{ width: 'auto', minWidth: '80px' }}>
          <option value="all">All</option>
        </select> */}
        {onNewChat && (
          <button
            className="btn btn-dark btn-custom-radius text-nowrap"
            onClick={onNewChat}
            type="button"
            style={{ whiteSpace: 'nowrap' }}
          >
            <i className="bi bi-plus-lg me-1"></i>
            New Chat
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatSidebarSearch;
