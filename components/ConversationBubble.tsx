
import React from 'react';
import { MessageType } from '../types';

interface ConversationBubbleProps {
  type: MessageType;
  text: string;
}

const ConversationBubble: React.FC<ConversationBubbleProps> = ({ type, text }) => {
  const isUser = type === 'user';
  const isSystem = type === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center my-6">
        <span className="bg-stone-100 text-stone-400 text-[10px] px-4 py-1.5 rounded-full uppercase tracking-widest font-bold border border-stone-200">
          {text}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div
        className={`max-w-[80%] px-5 py-3.5 shadow-sm transition-all hover:shadow-md ${
          isUser
            ? 'bg-[#2b1d0e] text-white rounded-2xl rounded-tr-none'
            : 'bg-white text-stone-900 rounded-2xl rounded-tl-none border border-stone-100 border-l-4 border-[#c5a059]'
        }`}
      >
        <p className="text-sm font-medium leading-relaxed">{text}</p>
      </div>
    </div>
  );
};

export default ConversationBubble;
