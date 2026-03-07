
'use client';

import { Mic, Loader2, MicOff, Send, User, X, Bot } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from '../ui/dialog';
import { useEffect, useRef, useState, useTransition } from 'react';
import { voiceAgentFlow } from '@/ai/flows/voice-agent-flow';
import type { VoiceAgentInput } from '@/ai/flows/voice-agent-flow';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '../ui/select';
import { motion, AnimatePresence } from 'framer-motion';

type Message = {
  role: 'user' | 'assistant';
  text: string;
  audioUrl?: string;
  isSpeaking?: boolean;
};

const voices = [
    { name: 'Crios', gender: 'Male', description: 'Calm, Deep' },
    { name: 'Algenib', gender: 'Male', description: 'Standard, Clear' },
    { name: 'Achernar', gender: 'Female', description: 'Warm, Friendly' },
    { name: 'Hadar', gender: 'Female', description: 'Bright, Crisp' },
    { name: 'Enif', gender: 'Male', description: 'Mature, Authoritative' },
    { name: 'Fomalhaut', gender: 'Female', description: 'Gentle, Soothing' },
];

export function VoiceAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('Crios');
  const [isPending, startTransition] = useTransition();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    let recognition: SpeechRecognition | null = null;
    if (isListening) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          const transcript = Array.from(event.results)
            .map((result) => result[0])
            .map((result) => result.transcript)
            .join('');

          setInputValue(transcript);
        };
        recognition.start();
      } else {
        console.error('Speech recognition not supported in this browser.');
        setIsListening(false);
      }
    }

    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [isListening]);

  const handleMicClick = () => {
    setIsListening((prev) => !prev);
    if (!isListening) {
        setInputValue('');
    }
  };
  
  const handleSend = () => {
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    }

    const userMessage = inputValue.trim();
    if (!userMessage) return;

    setIsListening(false);
    setMessages((prev) => [...prev, { role: 'user', text: userMessage }]);
    setInputValue('');

    startTransition(async () => {
      const history = messages.map(m => ({
          role: m.role,
          text: m.text,
      }));
      const input: VoiceAgentInput = {
        query: userMessage,
        history,
        voice: selectedVoice,
      };

      try {
        const result = await voiceAgentFlow(input);
        
        const audio = new Audio(result.audioUrl);
        audioRef.current = audio;
        
        const assistantMessage: Message = {
          role: 'assistant',
          text: result.text,
          audioUrl: result.audioUrl,
          isSpeaking: true,
        };
  
        setMessages((prev) => [...prev, assistantMessage]);
        
        audio.play();
        audio.onended = () => {
           setMessages((prev) => prev.map(m => m.audioUrl === result.audioUrl ? {...m, isSpeaking: false} : m));
        };
      } catch (error) {
        console.error("Voice agent flow failed:", error);
        const errorMessage: Message = {
            role: 'assistant',
            text: "Sorry, I couldn't process that. Please try again."
        }
        setMessages((prev) => [...prev, errorMessage]);
      }
    });
  }


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Mic />
          <span className="sr-only">Open Google Voice Assistant</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl h-[70vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Google Voice Assistant</DialogTitle>
          <DialogDescription>
            Ask me anything about your farm. I can help with crop health, pest control, and more.
          </DialogDescription>
        </DialogHeader>

        <div className='flex items-center gap-4'>
            <Label htmlFor="voice-select">Voice</Label>
            <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                <SelectTrigger id="voice-select" className="flex-1">
                    <SelectValue placeholder="Select a voice" />
                </SelectTrigger>
                <SelectContent>
                     {voices.map(voice => (
                        <SelectItem key={voice.name} value={voice.name}>
                            {voice.gender} - {voice.description} ({voice.name})
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>

        <ScrollArea className="flex-1 -mx-6 px-6" ref={scrollAreaRef}>
            <div className="space-y-6 pr-4">
                <AnimatePresence>
                    {messages.map((message, index) => (
                        <motion.div
                            key={index}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className={cn("flex items-start gap-3", message.role === 'user' ? 'justify-end' : 'justify-start')}
                        >
                            {message.role === 'assistant' && (
                                <motion.div 
                                    className="bg-primary rounded-full p-2 text-primary-foreground"
                                    animate={{ scale: message.isSpeaking ? [1, 1.2, 1] : 1 }}
                                    transition={{ duration: 1, repeat: message.isSpeaking ? Infinity : 0, ease: "easeInOut" }}
                                >
                                    <Bot size={20} />
                                </motion.div>
                            )}
                            <div className={cn("rounded-lg px-4 py-2 max-w-sm shadow-sm", message.role === 'user' ? 'bg-muted' : 'bg-primary/10')}>
                                <p className="text-sm">{message.text}</p>
                            </div>
                            {message.role === 'user' && (
                                <div className="bg-muted rounded-full p-2">
                                    <User size={20} />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
                {isPending && (
                     <motion.div
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-3 justify-start"
                    >
                         <div className="bg-primary rounded-full p-2 text-primary-foreground">
                            <Bot size={20} />
                        </div>
                        <div className="rounded-lg px-4 py-3 bg-primary/10">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        </div>
                    </motion.div>
                )}
            </div>
        </ScrollArea>

        <DialogFooter className="border-t pt-4">
            <div className="relative w-full">
            <Textarea
                placeholder="Type your message or use the microphone..."
                className="w-full pr-24"
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                    }
                }}
            />
            <div className='absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2'>
                <Button variant="ghost" size="icon" onClick={handleMicClick}>
                    {isListening ? <MicOff className="text-destructive"/> : <Mic />}
                </Button>
                <Button size="icon" onClick={handleSend} disabled={isPending || !inputValue.trim()}>
                    <Send />
                </Button>
            </div>
            </div>
        </DialogFooter>
         <DialogClose asChild>
          <Button variant="ghost" size="icon" className="absolute top-4 right-4">
            <X/>
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
