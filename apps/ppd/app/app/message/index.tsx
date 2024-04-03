"use client"
import React, { useEffect, useState } from 'react';

interface Users {
  id: number;
  name: string;
}

const Message = () => {
  const [users, setUsers] = useState<Users[]>([]);
  const [selectedUser, setSelectedUser] = useState<Users | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);

  useEffect(() => {
    // Generate 10 random user names
    const randomUsers: Users[] = Array.from({ length: 10 }, (_, index) => ({
      id: index + 1,
      name: `User ${index + 1}`,
      picture: 'https://wtx-cdn.s3.amazonaws.com/img/profile.png',
      status: 'online'
    }));
    setUsers(randomUsers);

    // Select the first user by default
    if (randomUsers.length > 0) {
      setSelectedUser(randomUsers[0]);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMediumScreen(window.innerWidth >= 768);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleUserClick = (user: Users) => {
    setSelectedUser(user);
    setIsChatOpen(true);
  };

  const handleBackClick = () => {
    setIsChatOpen(false);
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-sm-12 col-md-12 mt-5">
          <div className="card">
            <div className="card-body">
              {isMediumScreen ? (
                // For medium and large screens, show the chat UI
                <div className="container-fluid">
                  <div className="row">
                    {/* Sidebar */}
                    <div className="col-md-3 bg-light sidebar">
                      <ul className="list-group">
                        {users.map((user) => (
                          <li
                            key={user.id}
                            className={`list-group-item ${user.id === selectedUser?.id ? 'active' : ''}`}
                            onClick={() => handleUserClick(user)}
                            style={{ cursor: 'pointer' }}
                          >
                            {user.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {/* Main Chat */}
                    <div className="col-md-9 chat">
                      <h3 className="text-center">Chat with {selectedUser?.name}</h3>
                      {/* Chat messages go here */}
                      <div className="chat-container">
                        {/* Display dummy messages */}
                        <div className="message">Hello, how can I help you?</div>
                        <div className="message">Sure, I will check that for you.</div>
                        {/* Dummy messages end */}
                      </div>
                      <div className="input-group mb-3">
                        <input type="text" className="form-control" placeholder="Type your message..." />
                        <button className="btn btn-primary">Send</button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                // For small screens, show the list of users or the chat panel based on isChatOpen
                <div className="d-md-none">
                  {!isChatOpen ? (
                    <ul className="list-group">
                      {users.map((user) => (
                        <li
                          key={user.id}
                          className="list-group-item"
                          onClick={() => handleUserClick(user)}
                          style={{ cursor: 'pointer' }}
                        >
                          {user.name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="container-fluid">
                      <div className="row">
                        {/* Main Chat */}
                        <div className="col-md-12 chat">
                          <div className="d-flex justify-content-between mb-3">
                            <button className="btn btn-secondary" onClick={handleBackClick}>Back</button>
                            <h3 className="text-center">Chat with {selectedUser?.name}</h3>
                          </div>
                          {/* Chat messages go here */}
                          <div className="chat-container">
                            {/* Display dummy messages */}
                            <div className="message">Hello, how can I help you?</div>
                            <div className="message">Sure, I will check that for you.</div>
                            {/* Dummy messages end */}
                          </div>
                          <div className="input-group mb-3">
                            <input type="text" className="form-control" placeholder="Type your message..." />
                            <button className="btn btn-primary">Send</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;



