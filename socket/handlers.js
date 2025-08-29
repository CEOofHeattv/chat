import { dbHelpers } from '../lib/supabase.js';

export function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Handle user joining
    socket.on('user_join', async (userData) => {
      try {
        socket.userId = userData.id;
        socket.username = userData.username;
        
        // Update user online status
        await dbHelpers.updateOnlineStatus(userData.id, true);
        
        // Join user to general room
        socket.join('general');
        
        // Broadcast user joined
        socket.to('general').emit('user_joined', {
          id: userData.id,
          username: userData.username,
          avatar_url: userData.avatar_url
        });
        
        console.log(`${userData.username} joined the chat`);
      } catch (error) {
        console.error('Error handling user join:', error);
        socket.emit('error', { message: 'Failed to join chat' });
      }
    });

    // Handle new messages
    socket.on('send_message', async (messageData) => {
      try {
        const message = await dbHelpers.createMessage({
          content: messageData.content,
          user_id: socket.userId,
          message_type: messageData.type || 'text',
          reply_to: messageData.reply_to || null
        });

        // Broadcast to all users in the room
        io.to('general').emit('new_message', message);
        
        console.log(`Message sent by ${socket.username}: ${messageData.content}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing_start', (userData) => {
      socket.to('general').emit('user_typing', {
        userId: userData.id,
        username: userData.username,
        isTyping: true
      });
    });

    socket.on('typing_stop', (userData) => {
      socket.to('general').emit('user_typing', {
        userId: userData.id,
        username: userData.username,
        isTyping: false
      });
    });

    // Handle user disconnect
    socket.on('disconnect', async () => {
      try {
        if (socket.userId) {
          // Update user offline status
          await dbHelpers.updateOnlineStatus(socket.userId, false);
          
          // Broadcast user left
          socket.to('general').emit('user_left', {
            id: socket.userId,
            username: socket.username
          });
          
          console.log(`${socket.username || 'Unknown user'} disconnected`);
        }
      } catch (error) {
        console.error('Error handling disconnect:', error);
      }
    });

    // Handle message reactions (future feature)
    socket.on('add_reaction', async (data) => {
      try {
        // Placeholder for reaction functionality
        socket.to('general').emit('message_reaction', {
          messageId: data.messageId,
          reaction: data.reaction,
          userId: socket.userId
        });
      } catch (error) {
        console.error('Error adding reaction:', error);
      }
    });
  });

  // Store io instance for use in routes
  io.app = io;
}