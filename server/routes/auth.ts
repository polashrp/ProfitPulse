import { Router } from 'express';
import { login, register, loginSchema, registerSchema, isAuthenticated } from '../auth/localAuth';
import { z } from 'zod';

const router = Router();

// Register new user
router.post('/register', async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    const user = await register(data);
    
    if (!user) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Log the user in after registration
    req.session.user = user;
    res.status(201).json({ message: 'Registration successful', user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { username, password } = loginSchema.parse(req.body);
    const user = await login(username, password);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    req.session.user = user;
    res.json({ message: 'Login successful', user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/me', isAuthenticated, (req, res) => {
  res.json({ user: req.session.user });
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
});

export default router;
