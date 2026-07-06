import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../App';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { apiUrl } from '../api';

export default function ChatWidget() {
  const { token } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your Bloom Gemini Assistant. I can answer questions about your cycle phases, share wellness tips, or adjust your weekly workout and nutrition plan (e.g. "I\'m too tired this week, adapt my workouts"). How can I help you today?'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages list changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMessage = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // Map message history in a format suitable for Gemini
      // [{ role: 'user'|'assistant', content: '...' }]
      const chatHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const res = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMessage,
          history: chatHistory
        })
      });

      const data = await res.json();

      if (res.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
        
        // If a tool was triggered (e.g. plan updated), notify PlanView page
        if (data.toolCalled) {
          window.dispatchEvent(new Event('planUpdated'));
        }
      } else {
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: `Error: ${data.error || 'Failed to connect to agent.'}` }
        ]);
      }
    } catch (err) {
      console.error('Chat widget communication error:', err);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'I am having trouble connecting right now. Please verify that the backend server is running.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[500px] bg-bloom-peach border border-bloom-tan rounded-3xl shadow-xl flex flex-col mb-4 overflow-hidden animate-fade-in">
          
          {/* Header */}
          <div className="bg-bloom-tan/80 px-6 py-4 border-b border-bloom-tan flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-bloom-pink p-1.5 rounded-full">
                <Sparkles className="h-4 w-4 text-bloom-charcoal" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-bloom-charcoal">Bloom Gemini</h3>
                <span className="text-[10px] text-bloom-charcoal/70 uppercase font-semibold tracking-wider">Wellness Assistant</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-bloom-pink/50 rounded-full transition-all text-bloom-charcoal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-grow p-4 overflow-y-auto space-y-3 bg-bloom-bg/30">
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-bloom-tan text-bloom-charcoal rounded-br-none'
                      : 'bg-white text-bloom-charcoal border border-bloom-tan/20 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            
            {/* Typing Loader bubble */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-bloom-charcoal border border-bloom-tan/20 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex items-center gap-1">
                  <div className="h-2 w-2 bg-bloom-tan rounded-full animate-bounce"></div>
                  <div className="h-2 w-2 bg-bloom-tan rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="h-2 w-2 bg-bloom-tan rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Safety Notice Footer */}
          <div className="bg-bloom-pink/20 px-4 py-1.5 border-t border-b border-bloom-tan/10 text-center">
            <span className="text-[10px] text-bloom-charcoal/60 leading-tight">
              AI recommendations. Not a replacement for professional medical guidance.
            </span>
          </div>

          {/* Form Composer Input */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white flex gap-2 border-t border-bloom-tan/20">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask Gemini about symptoms, plans..."
              className="flex-grow bg-bloom-bg/40 border border-bloom-tan/30 rounded-full px-4 py-2.5 text-sm text-bloom-charcoal placeholder-bloom-charcoal/50 focus:outline-none focus:ring-1 focus:ring-bloom-tan"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || loading}
              className="bg-bloom-tan text-bloom-charcoal p-2.5 rounded-full hover:bg-bloom-pink transition-all active:scale-95 disabled:opacity-50 disabled:scale-100 flex items-center justify-center border border-bloom-tan"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>
      )}

      {/* Circle Toggle Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-bloom-tan text-bloom-charcoal p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform active:scale-95 flex items-center justify-center hover:bg-bloom-pink group border border-bloom-tan"
        aria-label="Open Gemini Assistant"
      >
        {isOpen ? (
          <X className="h-6 w-6 animate-pulse-ring" />
        ) : (
          <div className="flex items-center gap-1.5">
            <MessageSquare className="h-6 w-6 group-hover:rotate-12 transition-transform duration-300" />
            {!isOpen && <span className="font-bold text-sm hidden md:inline px-1">Bloom Gemini</span>}
          </div>
        )}
      </button>

    </div>
  );
}
