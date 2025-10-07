// Socket event handler for User_Online_Message_Read
export const socketEventHandler = {
  setSocket: (socket: any) => {
    if (!socket) return;
    
    // Listen for message read status updates from backend
    socket.on('User_Online_Message_Read', (data: any) => {
      console.log('User_Online_Message_Read event received:', data);
      
      // Dispatch custom event for UI update
      window.dispatchEvent(new CustomEvent('messageStatusUpdate', {
        detail: {
          messageId: data.messageId,
          status: data.status,
          readBy: data.readBy
        }
      }));
    });
  },
  cleanup: (socket: any) => {
    if (socket) {
      socket.off('User_Online_Message_Read');
    }
  }
};
