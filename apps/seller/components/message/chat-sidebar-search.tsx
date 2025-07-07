import { useState, useCallback } from "react";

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
}

const ChatSidebarSearch: React.FC<ChatSearchProps> = ({ chatList, setSearchChatList, setSearchChat }) => {
  const [searchChatLocal, setSearchChatLocal] = useState("");

  const handleSearch = useCallback(
    debounce((query: string) => {
      const filteredChats = chatList.filter(
        (chat) =>
          chat.receiverUser?.fullName.toLowerCase().includes(query.toLowerCase())
      );
      setSearchChatList(filteredChats);
    }, 300),
    [chatList, setSearchChatList]
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchChat(query);
    setSearchChatLocal(query);
    handleSearch(query);
  };

  return (
    <form className="d-flex align-items-center mb-3" role="search">
      <input
        className="form-control pe-1 ps-2"
        placeholder="Search"
        aria-label="Search"
        type="search"
        value={searchChatLocal}
        onChange={handleChange}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
      />
    </form>
  );
};

export default ChatSidebarSearch;
