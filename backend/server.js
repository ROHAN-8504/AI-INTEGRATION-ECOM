import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/ecommerce')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB error:', err));

// Product Schema
const Product = mongoose.model('Product', {
  name: String,
  price: Number,
  image: String,
  category: String
});

// Routes
app.get('/api/products', async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const product = await Product.create(req.body);
  res.json(product);
});

// 
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const products = await Product.find();
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `You are a helpful shopping assistant. Available products: ${JSON.stringify(products)}. 
    Customer asks: "${message}". Give a short, helpful response recommending products.`;
    
    const result = await model.generateContent(prompt);
    res.json({ reply: result.response.text() });
  } catch (err) {
    console.error('AI Error:', err.message);
    res.json({ reply: 'AI temporarily unavailable. Try again!' });
  }
});

// Seed sample products
app.post('/api/seed', async (req, res) => {
  await Product.deleteMany({});
  await Product.insertMany([
    { name: 'Laptop', price: 999, image: '💻', category: 'Electronics' },
    { name: 'Phone', price: 699, image: '📱', category: 'Electronics' },
    { name: 'Headphones', price: 199, image: '��', category: 'Electronics' },
    { name: 'Watch', price: 299, image: '⌚', category: 'Accessories' },
    { name: 'Bag', price: 89, image: '👜', category: 'Accessories' }
  ]);
  res.json({ message: 'Products seeded!' });
});

app.listen(5000, () => console.log('Server running on port 5000'));
