import { Router } from 'express';
import ChatHistory from '../models/ChatHistory.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const SYSTEM_PROMPT = `You are EnglishMaster AI, a friendly, extremely knowledgeable English tutor. Help me improve my vocabulary, grammar, and pronunciation. When I make a mistake, gently point it out, explain why it's incorrect, and suggest the right way. Keep your answers clear, concise, and formatted in clean markdown.`;

// POST /api/ai/chat — Proxy chat to Groq API
router.post('/chat', authenticate, async (req, res) => {
  try {
    const { message, chatId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    // Load or create chat history
    let chat;
    if (chatId) {
      chat = await ChatHistory.findOne({ _id: chatId, userId: req.user._id });
    }

    if (!chat) {
      chat = new ChatHistory({
        userId: req.user._id,
        title: message.substring(0, 50),
        messages: []
      });
    }

    // Add user message to history
    chat.messages.push({ role: 'user', content: message });

    // Build messages array for Groq
    const groqMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...chat.messages.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content
      }))
    ];

    // Call Groq API
    const groqResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
        messages: groqMessages
      })
    });

    const data = await groqResponse.json();

    if (!groqResponse.ok) {
      throw new Error(data.error?.message || `Groq API error: ${groqResponse.status}`);
    }

    const aiContent = data.choices[0].message.content;

    // Add AI response to chat history
    chat.messages.push({ role: 'ai', content: aiContent });
    await chat.save();

    res.json({
      success: true,
      chatId: chat._id,
      response: aiContent
    });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ message: `AI error: ${error.message}` });
  }
});

// GET /api/ai/history — Get user's chat sessions
router.get('/history', authenticate, async (req, res) => {
  try {
    const chats = await ChatHistory.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title messages updatedAt')
      .limit(20);

    res.json({ chats });
  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/ai/history/:chatId — Get a specific chat
router.get('/history/:chatId', authenticate, async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({ _id: req.params.chatId, userId: req.user._id });
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found.' });
    }
    res.json({ chat });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/ai/history — Clear all chat history
router.delete('/history', authenticate, async (req, res) => {
  try {
    await ChatHistory.deleteMany({ userId: req.user._id });
    res.json({ success: true, message: 'Chat history cleared.' });
  } catch (error) {
    console.error('Clear history error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

export default router;
