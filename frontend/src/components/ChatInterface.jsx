import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, FileText, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatInterface = ({ messages, isTyping, onSendMessage }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isTyping) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60">
            <Bot className="w-16 h-16 mb-4 text-blue-400" />
            <h2 className="text-xl font-medium mb-2 text-slate-300">DocAnalyzer AI is Ready</h2>
            <p className="text-sm">Upload a document and ask me anything about it.</p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto flex flex-col gap-6 pb-20">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'user' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-blue-500/20 text-blue-400'
                  }`}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>

                  {/* Message Bubble */}
                  <div className={`flex flex-col gap-2 max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed glass-panel ${
                      msg.role === 'user' 
                        ? 'bg-indigo-500/10 border-indigo-500/20 rounded-tr-sm' 
                        : 'bg-slate-800/40 rounded-tl-sm'
                    }`}>
                      {msg.content}
                    </div>
                    
                    {/* Source citations */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 w-full flex flex-col gap-2">
                        <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                          <Info className="w-3 h-3" /> Sources:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((source, sIdx) => (
                            <div key={sIdx} className="group relative">
                              <div className="text-xs py-1 px-3 rounded-full bg-slate-800 border border-slate-700 text-slate-300 cursor-help flex items-center gap-1 hover:bg-slate-700">
                                <FileText className="w-3 h-3" />
                                Doc chunk {sIdx + 1}
                              </div>
                              <div className="absolute left-0 bottom-full mb-2 w-64 p-3 bg-slate-800 border border-slate-700 rounded-lg text-xs shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                                <div className="font-semibold text-blue-400 mb-1">{source.source.split('/').pop()}</div>
                                <div className="text-slate-300 line-clamp-4">{source.content}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-blue-500/20 text-blue-400">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-4 rounded-2xl glass-panel bg-slate-800/40 rounded-tl-sm flex items-center gap-1 h-12">
                  <div className="w-2 h-2 rounded-full bg-blue-400 typing-dot"></div>
                  <div className="w-2 h-2 rounded-full bg-blue-400 typing-dot"></div>
                  <div className="w-2 h-2 rounded-full bg-blue-400 typing-dot"></div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/80 to-transparent pointer-events-none">
        <div className="max-w-4xl mx-auto pointer-events-auto">
          <form 
            onSubmit={handleSubmit}
            className="glass-panel rounded-2xl p-2 flex items-end gap-2 bg-slate-800/60 shadow-2xl"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about your documents..."
              className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none text-sm p-3 text-slate-200 placeholder:text-slate-500"
              rows={1}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isTyping}
              className="w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shrink-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-1"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <div className="text-center mt-3 text-xs text-slate-500">
            Powered by Ollama (Local LLM) and LangChain. 100% Free & Private.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
