/**
 * Mock API Server for MedLens
 * Allows testing the web app without full Rails setup
 * Run with: node mock-api.js
 */

const http = require('http');
const url = require('url');
const crypto = require('crypto');

// In-memory user storage (for demo only)
const users = new Map();
const tokens = new Map();

// Helper functions
function generateToken(userId) {
  return crypto.randomBytes(32).toString('hex');
}

function parseJSON(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

// Routes
const routes = {
  // Auth endpoints
  'POST /api/v1/auth/signup': (req, res, body) => {
    const { user } = body;
    if (!user || !user.email || !user.password || !user.name) {
      return sendJSON(res, 400, { errors: ['Email, password, and name are required'] });
    }

    if (users.has(user.email)) {
      return sendJSON(res, 400, { errors: ['Email already exists'] });
    }

    const userId = crypto.randomUUID();
    const userData = {
      id: userId,
      email: user.email,
      name: user.name,
      password: user.password, // In real app, this would be hashed
      role: 'user',
      created_at: new Date().toISOString(),
    };

    users.set(user.email, userData);

    const token = generateToken(userId);
    const refreshToken = generateToken(userId);
    tokens.set(token, { userId, type: 'access', expiresAt: Date.now() + 15 * 60 * 1000 });
    tokens.set(refreshToken, { userId, type: 'refresh', expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 });

    return sendJSON(res, 201, {
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role,
        created_at: userData.created_at,
      },
      token,
      refresh_token: refreshToken,
    });
  },

  'POST /api/v1/auth/login': (req, res, body) => {
    const { auth } = body;
    if (!auth || !auth.email || !auth.password) {
      return sendJSON(res, 400, { error: 'Email and password are required' });
    }

    const user = users.get(auth.email);
    if (!user || user.password !== auth.password) {
      return sendJSON(res, 401, { error: 'Invalid email or password' });
    }

    const token = generateToken(user.id);
    const refreshToken = generateToken(user.id);
    tokens.set(token, { userId: user.id, type: 'access' });
    tokens.set(refreshToken, { userId: user.id, type: 'refresh' });

    return sendJSON(res, 200, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        created_at: user.created_at,
      },
      token,
      refresh_token: refreshToken,
    });
  },

  'POST /api/v1/auth/refresh': (req, res, body) => {
    const { auth } = body;
    if (!auth || !auth.refresh_token) {
      return sendJSON(res, 401, { error: 'Refresh token required' });
    }

    const tokenData = tokens.get(auth.refresh_token);
    if (!tokenData || tokenData.type !== 'refresh') {
      return sendJSON(res, 401, { error: 'Invalid refresh token' });
    }

    const user = Array.from(users.values()).find(u => u.id === tokenData.userId);
    if (!user) {
      return sendJSON(res, 401, { error: 'User not found' });
    }

    const newToken = generateToken(user.id);
    const newRefreshToken = generateToken(user.id);
    tokens.set(newToken, { userId: user.id, type: 'access' });
    tokens.set(newRefreshToken, { userId: user.id, type: 'refresh' });

    return sendJSON(res, 200, {
      token: newToken,
      refresh_token: newRefreshToken,
    });
  },

  // Profile endpoints
  'GET /api/v1/profile': (req, res, body, token) => {
    if (!token) {
      return sendJSON(res, 401, { error: 'Unauthorized' });
    }

    const tokenData = tokens.get(token);
    if (!tokenData) {
      return sendJSON(res, 401, { error: 'Invalid token' });
    }

    const user = Array.from(users.values()).find(u => u.id === tokenData.userId);
    if (!user) {
      return sendJSON(res, 404, { error: 'User not found' });
    }

    return sendJSON(res, 200, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        created_at: user.created_at,
      },
      health_profile: {
        id: crypto.randomUUID(),
        date_of_birth: null,
        gender: 'not_specified',
        height_cm: null,
        weight_kg: null,
        dietary_preference: 'not_specified',
        allergies: null,
        medications: null,
        existing_conditions: null,
        preferred_language: 'en',
        preferred_location: {},
        age: null,
        bmi: null,
      },
    });
  },

  'PATCH /api/v1/profile': (req, res, body, token) => {
    if (!token) {
      return sendJSON(res, 401, { error: 'Unauthorized' });
    }

    const tokenData = tokens.get(token);
    if (!tokenData) {
      return sendJSON(res, 401, { error: 'Invalid token' });
    }

    const user = Array.from(users.values()).find(u => u.id === tokenData.userId);
    if (!user) {
      return sendJSON(res, 404, { error: 'User not found' });
    }

    // Update user if provided
    if (body.user) {
      if (body.user.name) user.name = body.user.name;
      if (body.user.email) user.email = body.user.email;
    }

    return sendJSON(res, 200, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        created_at: user.created_at,
      },
      health_profile: {},
    });
  },

  'DELETE /api/v1/profile': (req, res, body, token) => {
    if (!token) {
      return sendJSON(res, 401, { error: 'Unauthorized' });
    }

    return sendJSON(res, 200, {
      message: 'Account scheduled for deletion (7-day grace period)',
    });
  },
};

// Create server
const server = http.createServer((req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return sendJSON(res, 200, {});
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;
  const routeKey = `${method} ${pathname}`;

  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    const parsedBody = parseJSON(body);
    const token = req.headers.authorization?.replace('Bearer ', '');

    const handler = routes[routeKey];
    if (handler) {
      try {
        handler(req, res, parsedBody, token);
      } catch (error) {
        console.error('Error:', error);
        sendJSON(res, 500, { error: 'Internal server error' });
      }
    } else {
      sendJSON(res, 404, { error: 'Not found' });
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║      Mock API Server for MedLens Started! 🚀         ║
╠══════════════════════════════════════════════════════╣
║ API:  http://localhost:${PORT}/api/v1                ║
║ Env:  NEXT_PUBLIC_API_URL=http://localhost:${PORT}  ║
║                                                      ║
║ Ready to handle:                                     ║
║   ✓ Auth (signup, login, refresh)                   ║
║   ✓ Profile (get, update, delete)                   ║
║                                                      ║
║ Web app at: http://localhost:3001                   ║
╚══════════════════════════════════════════════════════╝
  `);
});
