import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Info } from 'lucide-react';

const Assistant = () => {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: "Hello! I'm your TB Health Assistant. I can help with information about symptoms, precautions, and general TB awareness. How can I assist you today?" 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/chat', { 
        message: input 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm sorry, I'm having trouble connecting right now. Please try again later." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 8rem)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="section-title" style={{ marginBottom: 0 }}>AI Health Assistant</h1>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          padding: '0.5rem 1rem', 
          background: 'rgba(34, 211, 238, 0.1)', 
          color: 'var(--accent)', 
          borderRadius: '0.75rem',
          fontSize: '0.875rem'
        }}>
          <Info size={16} />
          Non-Diagnostic AI
        </div>
      </div>

      <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', overflow: 'hidden' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {messages.map((msg, index) => (
            <div key={index} style={{ 
              display: 'flex', 
              gap: '1rem', 
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              alignItems: 'flex-start'
            }}>
              <div style={{ 
                padding: '0.75rem', 
                background: msg.role === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)', 
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} color="var(--accent)" />}
              </div>
              <div style={{ 
                maxWidth: '70%', 
                padding: '1rem', 
                background: msg.role === 'user' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255,255,255,0.03)', 
                borderRadius: '1.25rem',
                borderBottomRightRadius: msg.role === 'user' ? '0.25rem' : '1.25rem',
                borderBottomLeftRadius: msg.role === 'assistant' ? '0.25rem' : '1.25rem',
                border: '1px solid var(--glass-border)',
                lineHeight: '1.5',
                fontSize: '0.9375rem',
                whiteSpace: 'pre-wrap'
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.75rem' }}>
                <Bot size={20} color="var(--accent)" />
              </div>
              <div className="glass-card" style={{ padding: '1rem', borderRadius: '1.25rem', borderBottomLeftRadius: '0.25rem' }}>
                <Loader2 className="animate-spin" size={20} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', padding: '1rem', borderTop: '1px solid var(--glass-border)' }}>
          <input 
            type="text" 
            className="form-input" 
            placeholder="Ask about TB symptoms, precautions..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button className="btn btn-primary" style={{ padding: '0.75rem' }} disabled={loading || !input.trim()}>
            <Send size={20} />
          </button>
        </form>
      </div>
      
      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '1rem' }}>
        AI responses are for informational purposes only. "Consult a doctor for medical advice."
      </p>
    </div>
  );
};

export default Assistant;
