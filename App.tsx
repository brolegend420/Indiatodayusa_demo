
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, FunctionDeclaration, Type } from '@google/genai';
import { SYSTEM_INSTRUCTION } from './constants';
import { ChatMessage, MessageType } from './types';
import { createPcmBlob, decode, decodeAudioData } from './utils/audioUtils';
import MenuCard from './components/MenuCard';
import ConversationBubble from './components/ConversationBubble';

// Function Declarations
const log_cake_order: FunctionDeclaration = {
  name: 'log_cake_order',
  parameters: {
    type: Type.OBJECT,
    description: 'Log a custom cake order into the system.',
    properties: {
      customer_name: { type: Type.STRING },
      customer_phone: { type: Type.STRING },
      cake_flavor: { type: Type.STRING },
      cake_size: { type: Type.STRING },
      pickup_date: { type: Type.STRING },
      pickup_time: { type: Type.STRING },
      occasion: { type: Type.STRING },
      dietary_restrictions: { type: Type.STRING },
      custom_message: { type: Type.STRING },
      design_notes: { type: Type.STRING },
      total_price: { type: Type.NUMBER },
    },
    required: ['customer_name', 'customer_phone', 'cake_flavor', 'cake_size', 'pickup_date', 'pickup_time', 'occasion', 'total_price'],
  },
};

const log_dessert_order: FunctionDeclaration = {
  name: 'log_dessert_order',
  parameters: {
    type: Type.OBJECT,
    description: 'Log a dessert order.',
    properties: {
      customer_name: { type: Type.STRING },
      customer_phone: { type: Type.STRING },
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            item_name: { type: Type.STRING },
            quantity: { type: Type.NUMBER },
            unit_price: { type: Type.NUMBER },
          },
        },
      },
      pickup_date: { type: Type.STRING },
      pickup_time: { type: Type.STRING },
      occasion: { type: Type.STRING },
      total_price: { type: Type.NUMBER },
      special_instructions: { type: Type.STRING },
    },
    required: ['customer_name', 'customer_phone', 'items', 'pickup_date', 'pickup_time', 'total_price'],
  },
};

const log_snack_order: FunctionDeclaration = {
  name: 'log_snack_order',
  parameters: {
    type: Type.OBJECT,
    description: 'Log a savory snack order.',
    properties: {
      customer_name: { type: Type.STRING },
      customer_phone: { type: Type.STRING },
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            item_name: { type: Type.STRING },
            quantity: { type: Type.NUMBER },
            unit_price: { type: Type.NUMBER },
            veg_or_nonveg: { type: Type.STRING },
          },
        },
      },
      pickup_date: { type: Type.STRING },
      pickup_time: { type: Type.STRING },
      total_price: { type: Type.NUMBER },
    },
    required: ['customer_name', 'customer_phone', 'items', 'pickup_date', 'pickup_time', 'total_price'],
  },
};

const transfer_call: FunctionDeclaration = {
  name: 'transfer_call',
  parameters: {
    type: Type.OBJECT,
    description: 'Transfer the call to a human staff member.',
    properties: {
      reason: { type: Type.STRING },
      customer_name: { type: Type.STRING },
      brief_summary: { type: Type.STRING },
    },
    required: ['reason', 'customer_name', 'brief_summary'],
  },
};

const TOOLS = [{ functionDeclarations: [log_cake_order, log_dessert_order, log_snack_order, transfer_call] }];

const Logo: React.FC = () => (
  <div className="flex flex-col items-center py-6">
    <div className="relative border-[3px] border-[#c5a059] rounded-[60px/30px] px-10 py-4 flex flex-col items-center max-w-sm bg-white shadow-sm">
      {/* Simulated Logo components based on the image */}
      <div className="absolute -top-10 flex flex-col items-center">
          {/* Chef Hat Placeholder */}
          <div className="w-12 h-8 bg-[#c5a059] rounded-t-full mb-1"></div>
          <div className="w-16 h-1 bg-[#2b1d0e] rounded-full"></div>
      </div>
      <h1 className="font-brand text-4xl text-[#2b1d0e] tracking-tight leading-none mt-2">INDIA TODAY</h1>
      <div className="flex items-center gap-2 w-full mt-1">
        <div className="h-[1px] flex-1 bg-[#c5a059]"></div>
        <span className="text-xs font-bold tracking-[0.4em] text-[#2b1d0e]">BAKERY</span>
        <div className="h-[1px] flex-1 bg-[#c5a059]"></div>
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<string>('Ready to connect');
  const [isTransferred, setIsTransferred] = useState(false);

  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = useCallback((type: MessageType, text: string) => {
    setMessages(prev => [...prev, { type, text, timestamp: new Date() }]);
  }, []);

  const handleStop = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setIsActive(false);
    setStatus('Call disconnected');
    addMessage('system', 'Call disconnected');
  }, [addMessage]);

  const startCall = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }
      if (!outAudioContextRef.current) {
        outAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStatus('Initializing Catherine...');

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setStatus('Call in Progress');
            addMessage('system', 'Connected to Catherine');
            addMessage('ai', 'Hi! Catherine from India Today Bakery here. What can I get started for you today?');

            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(2048, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              const outCtx = outAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outCtx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                let result = "ok";
                if (fc.name === 'transfer_call') {
                  setIsTransferred(true);
                  addMessage('system', `TRANSFERRING CALL TO SPECIALIST`);
                  result = "Call transferred successfully.";
                } else if (fc.name.startsWith('log_')) {
                  addMessage('system', `ORDER LOGGED: ${fc.name.split('_')[1].toUpperCase()}`);
                }

                sessionPromise.then(session => {
                  session.sendToolResponse({
                    functionResponses: { id: fc.id, name: fc.name, response: { result } }
                  });
                });
              }
            }
          },
          onerror: (e) => handleStop(),
          onclose: () => handleStop()
        },
        config: {
          responseModalities: ['AUDIO'],
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: TOOLS,
          thinkingConfig: { thinkingBudget: 0 },
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      setStatus('Microphone access required');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <header className="bg-white/80 backdrop-blur-sm border-b border-stone-100 pt-10 pb-4 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center">
          <Logo />
          <div className="flex items-center gap-10 mt-6 text-[11px] font-bold uppercase tracking-[0.3em] text-stone-500">
            <span>Southlake, Texas</span>
            <div className="w-1.5 h-1.5 bg-[#c5a059] rounded-full"></div>
            <span>Est. 2024</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 flex flex-col">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col h-[65vh]">
            <div className="bg-stone-50/90 px-8 py-6 flex justify-between items-center border-b border-stone-100">
              <div>
                <h3 className="font-brand text-2xl text-[#2b1d0e] italic font-black">Catherine</h3>
                <p className="text-[10px] uppercase font-bold tracking-widest text-[#c5a059]">Ordering Assistant</p>
              </div>
              <button
                onClick={isActive ? handleStop : startCall}
                className={`px-10 py-4 rounded-full font-bold uppercase tracking-widest text-xs transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
                  isActive ? 'bg-stone-800 text-white' : 'bg-[#2b1d0e] text-white hover:bg-stone-900'
                }`}
              >
                {isActive ? 'Disconnect' : 'Start Voice Call'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-8 space-y-2 bg-white/50">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <div className="w-24 h-24 mb-6 border-2 border-stone-200 rounded-full flex items-center justify-center bg-white/80">
                    <svg className="w-10 h-10 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                  </div>
                  <h4 className="font-brand text-xl text-stone-800 mb-2">Voice Assistant Active</h4>
                  <p className="max-w-xs text-sm font-medium">Click above to start ordering via voice. Our assistant Catherine is optimized for quick, natural conversation.</p>
                </div>
              ) : (
                messages.map((m, idx) => <ConversationBubble key={idx} type={m.type} text={m.text} />)
              )}
              <div ref={transcriptEndRef} />
            </div>

            {isTransferred && (
              <div className="bg-[#2b1d0e] text-white p-4 text-center animate-pulse">
                <span className="text-[10px] uppercase font-bold tracking-[0.3em]">Connecting with human staff...</span>
              </div>
            )}
          </div>

          <div className="mt-8 flex gap-6">
            <div className="flex-1 bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
              <div className="w-1.5 h-10 bg-[#c5a059] rounded-full"></div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Order Hotline</p>
                <p className="text-sm font-bold text-stone-800">+1-817-819-8888</p>
              </div>
            </div>
            <div className="flex-1 bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
              <div className="w-1.5 h-10 bg-[#c5a059] rounded-full"></div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Daily Hours</p>
                <p className="text-sm font-bold text-stone-800">7:30 AM - 10:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <MenuCard />
        </div>
      </main>

      <footer className="bg-white/90 backdrop-blur-md border-t border-stone-100 py-12 px-6 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <h4 className="font-brand text-2xl text-[#2b1d0e] mb-2">India Today Bakery</h4>
            <p className="text-stone-500 text-[11px] font-bold uppercase tracking-widest">151 N Nolen Dr, Southlake TX 76092</p>
          </div>
          <div className="flex gap-12 text-[10px] font-bold uppercase tracking-widest text-stone-500">
             <a href="#" className="hover:text-[#c5a059] transition-colors">Cake Gallery</a>
             <a href="#" className="hover:text-[#c5a059] transition-colors">Bulk Orders</a>
             <a href="#" className="hover:text-[#c5a059] transition-colors">Our Story</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
