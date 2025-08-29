import { Router } from 'express';
import { supabase } from '../lib/supabase.js';

const router = Router();

// Get online users
router.get('/online', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_online', true)
      .order('username');

    if (error) throw error;

    res.json({
      success: true,
      data: data || []
    });
  } catch (error) {
    console.error('Error fetching online users:', error);
    res.status(500).json({ error: 'Failed to fetch online users' });
  }
});

// Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(404).json({ error: 'User not found' });
  }
});

// Update user status
router.patch('/:userId/status', async (req, res) => {
  try {
    const { userId } = req.params;
    const { is_online } = req.body;
    
    const { data, error } = await supabase
      .from('profiles')
      .update({ 
        is_online,
        last_seen: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    // Emit status change to all clients
    req.app.get('io').emit('user_status_change', data);

    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

export { router as userRoutes };