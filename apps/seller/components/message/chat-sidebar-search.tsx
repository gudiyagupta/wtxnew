import { useState, useEffect, useRef } from 'react';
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
  groupSearch?: string;
  setGroupSearch?: (value: string) => void;
  onNewChat?: () => void;
  activeTab?: 'direct' | 'groups';
  onTabChange?: (tab: 'direct' | 'groups') => void;
  onDirectSearch?: (query: string) => void;
  directChatsUnread?: number;
}

const ChatSidebarSearch: React.FC<ChatSearchProps> = ({
  chatList,
  setSearchChatList,
  setSearchChat,
  groupSearch = '',
  setGroupSearch,
  onNewChat,
  activeTab = 'direct',
  onTabChange,
  onDirectSearch,
  directChatsUnread = 0,
}) => {
  const [searchChatLocal, setSearchChatLocal] = useState('');
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const onDirectSearchRef = useRef(onDirectSearch);

  // Keep ref updated with latest callback
  useEffect(() => {
    onDirectSearchRef.current = onDirectSearch;
  }, [onDirectSearch]);

  const handleSearch = (query: string) => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new debounced timeout
    searchTimeoutRef.current = setTimeout(() => {
      if (onDirectSearchRef.current) {
        onDirectSearchRef.current(query);
      }
    }, 300);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchChatLocal(query);
    setSearchChat(query);
    // Trigger debounced search
    handleSearch(query);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const handleGroupSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setGroupSearch?.(query);
  };

  return (
    <div className="chat-sidebar-search-container">
      {/* Messages Header with Unread Count */}
      <div className="messages-header d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <h4 className="mb-0 fw-bold">Messages</h4>
          {activeTab === 'direct' && directChatsUnread > 0 && (
            <span className="badge bg-danger rounded-pill ms-2">
              {String(directChatsUnread).padStart(2, '0')}
            </span>
          )}
          {activeTab === 'groups' && chatList.reduce((total, chat) => total + (chat.unreadCount?.seller || 0), 0) > 0 && (
            <span className="badge bg-danger rounded-pill ms-2">
              {String(chatList.reduce((total, chat) => total + (chat.unreadCount?.seller || 0), 0)).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>

      {/* Tabs for Direct and Groups */}
      <div className="d-flex mb-3" style={{ borderBottom: '2px solid #e0e0e0' }}>
        <button
          type="button"
          className={`flex-grow-1 btn-tab ${activeTab === 'direct' ? 'active' : ''}`}
          onClick={() => onTabChange?.('direct')}
          style={{
            border: 'none',
            background: 'transparent',
            padding: '10px',
            fontSize: '14px',
            fontWeight: activeTab === 'direct' ? 600 : 400,
            color: activeTab === 'direct' ? '#183B59' : '#6c757d',
            borderBottom: activeTab === 'direct' ? '2px solid #183B59' : '2px solid transparent',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Direct
        </button>
        <button
          type="button"
          className={`flex-grow-1 btn-tab ${activeTab === 'groups' ? 'active' : ''}`}
          onClick={() => onTabChange?.('groups')}
          style={{
            border: 'none',
            background: 'transparent',
            padding: '10px',
            fontSize: '14px',
            fontWeight: activeTab === 'groups' ? 600 : 400,
            color: activeTab === 'groups' ? '#183B59' : '#6c757d',
            borderBottom: activeTab === 'groups' ? '2px solid #183B59' : '2px solid transparent',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Groups
        </button>
      </div>

      {/* Search Bar and New Chat - only show for Direct tab */}
      {activeTab === 'direct' && (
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
      )}

      {activeTab === 'groups' && (
        <div className="mb-3">
          <div className="position-relative">
            <i className="bi bi-search position-absolute" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'black', zIndex: 10 }}></i>
            <input
              className="form-control ps-5"
              placeholder="Search messages..."
              aria-label="Search group messages"
              type="search"
              value={groupSearch}
              onChange={handleGroupSearchChange}
              onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
              style={{ paddingLeft: '40px' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSidebarSearch;
