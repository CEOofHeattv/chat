# ChatSpace Render Server

A real-time chat server built with Express.js, Socket.IO, and Supabase for the ChatSpace application.

## Features

- **Real-time messaging** with Socket.IO
- **File uploads** (avatars, images, videos)
- **User presence** tracking (online/offline status)
- **Message replies** and threading
- **Rate limiting** and security middleware
- **Image optimization** with Sharp
- **Supabase integration** for data persistence

## Quick Start

### 1. Environment Setup

Copy the example environment file and configure your variables:

```bash
cp .env.example .env
```

Update `.env` with your actual values:

```env
# Server Configuration
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com

# Supabase Configuration
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Deploy to Render

1. Create a new Web Service on [Render](https://render.com)
2. Connect your GitHub repository
3. Set the following build and start commands:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add your environment variables in the Render dashboard
5. Deploy!

### 4. Update Frontend

Update your frontend's Socket.IO connection to point to your Render server URL.

## API Endpoints

### Upload Routes
- `POST /api/upload/avatar` - Upload user avatar
- `POST /api/upload/media` - Upload media files
- `DELETE /api/upload/:filename` - Delete uploaded file

### Message Routes
- `GET /api/messages` - Get recent messages
- `POST /api/messages` - Create new message

### User Routes
- `GET /api/users/online` - Get online users
- `GET /api/users/:userId` - Get user profile
- `PATCH /api/users/:userId/status` - Update user status

## Socket.IO Events

### Client to Server
- `user_join` - User joins the chat
- `send_message` - Send a new message
- `typing_start` - User starts typing
- `typing_stop` - User stops typing
- `add_reaction` - Add reaction to message

### Server to Client
- `new_message` - New message received
- `user_joined` - User joined the chat
- `user_left` - User left the chat
- `user_typing` - User typing status
- `message_reaction` - Message reaction added

## File Structure

```
uploads-render/
├── lib/
│   └── supabase.js          # Supabase client and helpers
├── routes/
│   ├── index.js             # Route setup
│   ├── upload.js            # File upload routes
│   ├── messages.js          # Message API routes
│   └── users.js             # User API routes
├── socket/
│   └── handlers.js          # Socket.IO event handlers
├── uploads/                 # Uploaded files directory
├── server.js                # Main server file
├── package.json             # Dependencies and scripts
└── .env.example             # Environment variables template
```

## Security Features

- **Helmet.js** for security headers
- **Rate limiting** to prevent abuse
- **File type validation** for uploads
- **CORS configuration** for cross-origin requests
- **File size limits** to prevent large uploads

## Development

Run the server in development mode with auto-restart:

```bash
npm run dev
```

## Production Deployment

The server is optimized for production deployment on Render with:
- Proper error handling
- Security middleware
- File optimization
- Real-time capabilities
- Scalable architecture

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment | production |
| `FRONTEND_URL` | Frontend domain | localhost:5173 |
| `SUPABASE_URL` | Supabase project URL | - |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service key | - |
| `MAX_FILE_SIZE` | Max upload size in bytes | 10485760 |
| `ALLOWED_FILE_TYPES` | Comma-separated MIME types | image/jpeg,image/png... |

## Support

For issues or questions, please check the logs in your Render dashboard or contact support.