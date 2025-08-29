import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Database helper functions
export const dbHelpers = {
  async getProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateOnlineStatus(userId, isOnline) {
    const { error } = await supabase
      .from('profiles')
      .update({ 
        is_online: isOnline,
        last_seen: new Date().toISOString()
      })
      .eq('id', userId);
    
    if (error) throw error;
  },

  async createMessage(messageData) {
    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select(`
        *,
        profiles:user_id(username, avatar_url),
        reply_message:reply_to(
          id,
          content,
          profiles:user_id(username)
        )
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  async getMessages(limit = 100) {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        profiles:user_id(username, avatar_url),
        reply_message:reply_to(
          id,
          content,
          profiles:user_id(username)
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data.reverse();
  }
};