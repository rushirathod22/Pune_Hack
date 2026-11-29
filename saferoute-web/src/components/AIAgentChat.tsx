import React, { useState } from 'react';
import { Send, Mic, Volume2, VolumeX, Bot } from 'lucide-react';
import type { ChatMessage } from '../types';
import { sendAgentMessage } from '../api';

interface AIAgentChatProps {
  emergencyId: string;
  token: string;
  userName: string;
  onEscalated?: () => void;
}

export const AIAgentChat: React.FC<AIAgentChatProps> = ({
  emergencyId,
  token,
  userName,
  onEscalated,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'agent',
      text: `I am Sathi, an AI assistant coordinating for ${userName}. Ask me about their live location, journey context, nearby police stations, or request an escalation.`,
      toolsUsed: ['get_emergency_status'],
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [listening, setListening] = useState(false);

  const speakText = (text: string) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const res = await sendAgentMessage(emergencyId, token, query);
      const agentMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'agent',
        text: res.response,
        toolsUsed: res.tools_used,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, agentMsg]);
      speakText(res.response);

      if (res.tools_used.includes('request_escalation') && onEscalated) {
        onEscalated();
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          sender: 'agent',
          text: 'Unable to reach Sathi backend right now. Please rely on the live telemetry above or contact local emergency services.',
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your question.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setListening(false);
      handleSend(transcript);
    };
    recognition.onerror = () => {
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };
    recognition.start();
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div className="card-title" style={{ marginBottom: 0 }}>
          <Bot size={20} color="#104f38" />
          <span>Sathi AI Emergency Coordinator</span>
        </div>
        <button
          className="btn btn-outline"
          style={{ padding: '6px 10px', fontSize: '0.8rem' }}
          onClick={() => {
            if (voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
            setVoiceEnabled(!voiceEnabled);
          }}
          title="Toggle Voice Output"
        >
          {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{voiceEnabled ? 'Voice On' : 'Muted'}</span>
        </button>
      </div>

      <div className="quick-chips">
        <button className="chip" onClick={() => handleSend('Where is she right now?')}>
          Where is she right now?
        </button>
        <button className="chip" onClick={() => handleSend('Show nearest police station')}>
          Nearest Police Station
        </button>
        <button className="chip" onClick={() => handleSend('What is her planned journey?')}>
          Journey Details
        </button>
        <button className="chip" onClick={() => handleSend('Escalate emergency immediately')}>
          Escalate Alert
        </button>
      </div>

      <div className="chat-box">
        <div className="chat-messages">
          {messages.map((m) => (
            <div key={m.id} className={`msg ${m.sender}`}>
              <div>{m.text}</div>
              {m.toolsUsed && m.toolsUsed.length > 0 && (
                <div className="tool-pills">
                  {m.toolsUsed.map((t, idx) => (
                    <span key={idx} className="tool-pill">
                      tool: {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="msg agent" style={{ color: '#64748b', fontStyle: 'italic' }}>
              Sathi is querying verified telemetry...
            </div>
          )}
        </div>
        <div className="chat-input-area">
          <button
            className="btn btn-outline"
            style={{ padding: '8px 12px', background: listening ? '#ffebee' : 'transparent' }}
            onClick={handleVoiceInput}
            title="Speak to Sathi"
          >
            <Mic size={18} color={listening ? '#d32f2f' : '#475569'} />
          </button>
          <input
            type="text"
            className="chat-input"
            placeholder="Ask Sathi about location, status, or help..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="btn btn-primary" onClick={() => handleSend()} disabled={loading}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
