require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const admin = require('firebase-admin');
const path = require('path');
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const userRoutes = require('./routes/users');
const certificateRoutes = require('./routes/certificates');
const categoryRoutes = require('./routes/categories');
const testRoutes = require('./routes/test');
const aiRoutes = require('./routes/ai');

// Check if running in production (e.g., on Render)
const isProduction = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';

// Initialize Firebase Admin safely if credentials are provided
if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET
    });
    console.log('Firebase Admin initialized successfully');
  } catch (error) {
    console.warn('Firebase Admin initialization notice:', error.message);
  }
} else {
  console.log('Firebase credentials not provided; Google OAuth will be disabled.');
}

// Initialize Express
const app = express();

// Middlewares
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configure CORS for deployment
const clientUrl = process.env.CLIENT_URL || 'http://localhost:8080';
const allowedOrigins = [
  clientUrl,
  'http://localhost:8080',
  'http://localhost:5173',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:5173',
  'https://eduflow.onrender.com'
];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/test', testRoutes);
app.use('/api/ai', aiRoutes);

// API Welcome route
app.get('/api', (req, res) => {
  res.send('Welcome to EduFlow API - Online Learning Platform');
});

// Serve frontend in production
if (isProduction) {
  console.log('Running in production mode, serving static files');
  
  // Define possible build paths in order of preference
  const possibleBuildPaths = [
    path.join(__dirname, '../public'),
    path.join(__dirname, '../../client/dist'),
    path.join(process.cwd(), 'client/dist'),
    path.join(process.cwd(), 'dist')
  ];
  
  // Find the first path that exists
  let clientBuildPath = null;
  for (const buildPath of possibleBuildPaths) {
    try {
      if (require('fs').existsSync(path.join(buildPath, 'index.html'))) {
        clientBuildPath = buildPath;
        break;
      }
    } catch (err) {
      console.log(`Path ${buildPath} not accessible`);
    }
  }
  
  if (!clientBuildPath) {
    console.error('Could not find client build directory!');
    console.error('Searched paths:', possibleBuildPaths);
    clientBuildPath = path.join(__dirname, '../public'); // Fallback path
  }
  
  console.log('Client build path:', clientBuildPath);
  
  // Serve static files
  app.use(express.static(clientBuildPath));
  
  // Handle React routing, return all requests to React app
  app.get('*', (req, res, next) => {
    if (req.url.startsWith('/api')) {
      return next(); // Let API routes handle API requests
    }
    
    const indexPath = path.join(clientBuildPath, 'index.html');
    console.log(`Attempting to serve: ${indexPath}`);
    
    if (require('fs').existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).send('Client application not found. Please check build configuration.');
    }
  });
} else {
  // Welcome route for development
  app.get('/', (req, res) => {
    res.send('Welcome to EduFlow API - Development Mode');
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Server error'
  });
});

// Connect to MongoDB with in-memory fallback for seamless local development
const autoSeed = require('./seeders/autoSeed');

const startListening = () => {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${isProduction ? 'production' : 'development'}`);
    console.log(`API available at: ${isProduction ? '/api' : `http://localhost:${PORT}/api`}`);
  });
};

const connectDBAndStart = async () => {
  console.log('Connecting to MongoDB...');
  
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 2000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10
      });
      console.log('Connected to MongoDB successfully');
      await autoSeed();
      startListening();
      return;
    } catch (err) {
      console.warn('⚠️ MongoDB connection to MONGODB_URI failed:', err.message);
      try {
        await mongoose.disconnect();
      } catch (discErr) {
        // ignore
      }
    }
  }

  // Fallback for local development
  if (!isProduction) {
    try {
      console.log('Starting in-memory MongoDB server for local development...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create({
        instance: { launchTimeout: 60000 }
      });
      const memoryUri = mongod.getUri();
      console.log(`In-memory MongoDB started at: ${memoryUri}`);
      
      await mongoose.connect(memoryUri);
      console.log('Connected to in-memory MongoDB successfully');
      await autoSeed();
      startListening();
      return;
    } catch (memErr) {
      console.error('Failed to start in-memory MongoDB:', memErr.message);
    }
  }

  if (isProduction) {
    console.error('❌ MongoDB connection error in production. Exiting.');
    process.exit(1);
  } else {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`⚠️ Server running on port ${PORT} WITHOUT database connection`);
      console.log('API endpoints requiring database access will not work');
    });
    
    app.use('/api', (req, res) => {
      res.status(503).json({
        error: 'Database connection failed',
        message: 'The server cannot connect to the database. Please try again later.'
      });
    });
  }
};

connectDBAndStart();
