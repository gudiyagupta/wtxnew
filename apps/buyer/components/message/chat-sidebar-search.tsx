import { useState, useCallback } from 'react';

// Custom debounce function
const debounce = (func: Function, delay: number) => {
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
    <div>
      {/* New Chat Button */}
      {onNewChat && (
        <button
          className="btn btn-dark w-100 mb-3"
          onClick={onNewChat}
          type="button"
        >
          <i className="bi bi-plus-lg me-2"></i>
          New Chat
        </button>
      )}
      
      {/* Search Bar */}
      <form className="d-flex align-items-center mb-3" role="search">
        <input
          className="form-control pe-1 ps-2"
          placeholder="Search"
          aria-label="Search"
          type="search"
          value={searchChatLocal}
          onChange={handleChange}
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        />
      </form>
    </div>
  );
};

export default ChatSidebarSearch;
