import React, { useState, useRef, useEffect } from 'react';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { Send, Smile } from 'lucide-react';

interface Message {
  text: string;
  playerName: string;
  isNotification?: boolean;
}

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (message: { text: string }) => void;
  currentPlayerName: string;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, currentPlayerName }) => {
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const chatBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setText(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleSend = () => {
    if (text.trim()) {
      onSendMessage({ text: text.trim() });
      setText('');
    }
  };

  return (
    <div className="w-80 bg-stone-900/70 backdrop-blur-md border-l border-stone-800 flex flex-col h-full shadow-2xl">
      <div className="p-4 border-b border-stone-800">
        <h3 className="font-bold text-gold-400 text-lg text-center luxury-font">الدردشة</h3>
      </div>
      <div ref={chatBodyRef} className="flex-1 p-4 space-y-3 overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col animate-fade-in ${msg.isNotification ? 'items-center' : 'items-start'}`}>
            {msg.isNotification ? (
              <span className="text-xs text-stone-500 italic bg-stone-800 px-2 py-1 rounded-full">{msg.text}</span>
            ) : (
              <div className={`w-auto max-w-[90%] rounded-lg px-3 py-2 ${msg.playerName === currentPlayerName ? 'bg-gold-600/80 self-end' : 'bg-stone-800 self-start'}`}>
                <span className={`block text-xs font-bold mb-1 ${msg.playerName === currentPlayerName ? 'text-stone-900' : 'text-gold-400'}`}>
                  {msg.playerName}
                </span>
                <p className="text-sm text-stone-100 break-words">{msg.text}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-stone-800 relative">
        {showEmojiPicker && (
          <div className="absolute bottom-full right-0 mb-2">
            <EmojiPicker onEmojiClick={handleEmojiClick} theme="dark" />
          </div>
        )}
        <div className="flex items-center gap-2">
          <button onClick={() => setShowEmojiPicker(p => !p)} className="p-2 text-stone-400 hover:text-gold-400 transition-colors">
            <Smile size={20} />
          </button>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اكتب رسالة..."
            className="flex-1 px-3 py-2 bg-stone-800 border border-stone-700 rounded-full text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-gold-500 transition-all"
          />
          <button onClick={handleSend} className="p-2 text-stone-400 bg-stone-800 rounded-full hover:bg-gold-500 hover:text-stone-900 transition-colors">
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
