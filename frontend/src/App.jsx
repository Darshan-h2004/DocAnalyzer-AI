import React, { useState } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';

function App() {
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async (query) => {
    // Add user message
    const userMessage = { role: 'user', content: query };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // We pass the full history to the backend (although currently our simple backend might ignore it, we can extend it later)
      const response = await axios.post('http://localhost:8000/query', { query });
      
      const aiMessage = { 
        role: 'ai', 
        content: response.data.answer,
        sources: response.data.sources 
      };
      
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Query error:", error);
      const errorMessage = { 
        role: 'ai', 
        content: "Sorry, I encountered an error connecting to the backend. Please make sure the FastAPI server is running." 
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const handleClearAll = async () => {
    try {
      await axios.post('http://localhost:8000/clear');
      setDocuments([]);
      setMessages([]);
    } catch (error) {
      console.error("Clear error:", error);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0f172a] text-slate-200 overflow-hidden font-sans">
      <Sidebar 
        documents={documents} 
        setDocuments={setDocuments} 
        onClearChat={handleClearChat}
        onClearAll={handleClearAll}
      />
      <ChatInterface 
        messages={messages} 
        isTyping={isTyping} 
        onSendMessage={handleSendMessage}
      />
    </div>
  );
}

export default App;
