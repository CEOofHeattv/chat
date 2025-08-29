import { Router } from 'express';
import { dbHelpers } from '../lib/supabase.js';

const router = Router();

// Get messages
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const messages = await dbHelpers.getMessages(limit);
    
    res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Create message
router.post('/', async (req, res) => {
  try {
    const { content, user_id, message_type = 'text', reply_to } = req.body;
    
    if (!content || !user_id) {
      return res.status(400).json({ error: 'Content and user_id are required' });
    }

    const messageData = {
      content,
      user_id,
      message_type,
      reply_to: reply_to || null
    };

    const message = await dbHelpers.createMessage(messageData);
    
    // Emit to all connected clients
    req.app.get('io').emit('new_message', message);
    
    res.json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: 'Failed to create message' });
  }
});

export { router as messageRoutes };