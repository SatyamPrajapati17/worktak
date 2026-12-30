import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Mic, MicOff, Volume2, VolumeX, Send, PhoneCall, Radio } from 'lucide-react';

interface VoiceAgentPanelProps {
  borrowerContext?: any;
  compact?: boolean;
}

export const VoiceAgentPanel: React.FC<VoiceAgentPanelProps> = ({ borrowerContext, compact = false }) => {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState(
    'SafeHisaab Voice Agent ready. Click the microphone or a quick prompt to ask about any borrower, hardship flag, repayment plan, or conduct guardrail.'
  );
  const [guardrailTag, setGuardrailTag] = useState('SAFEHISAAB VOICE READY');
  const [busy, setBusy] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string) => {
    if (muted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.includes('en-IN')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0];
    if (preferred) utterance.voice = preferred;
    utterance.rate = 1.02;
    utterance.pitch = 1.0;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const sendToVoiceAgent = async (text: string) => {
    const clean = text.trim();
    if (!clean || busy) return;
    setBusy(true);
    setTranscript(clean);
    try {
      const res = await fetch('/api/ai/voice-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: clean, borrowerContext }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReply(data.reply);
        setGuardrailTag(data.guardrailTag || 'GUARDRAIL VERIFIED');
        speakText(data.reply);
      } else {
        setReply(data.error?.message || 'Voice agent could not process request.');
      }
    } catch {
      setReply('Network error connecting to SafeHisaab Voice Agent.');
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    stopSpeaking();
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalCaptured = '';
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalCaptured += t + ' ';
        } else {
          interim += t;
        }
      }
      setTranscript((finalCaptured + interim).trim());
    };
    recognition.onerror = () => {
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
      if (finalCaptured.trim()) {
        sendToVoiceAgent(finalCaptured.trim());
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const quickVoicePrompts = [
    'Check Priya Deshmukh hardship status',
    'What is the next-best action for Ramesh Kulkarni?',
    'Explain SafeHisaab 5 conduct guardrails',
    'How does the affordability EMI plan work?',
  ];

  return (
    <GlassCard variant="yellow" hud className="p-5 bg-wt-black/95 border-2 border-wt-yellow space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-wt-white/20 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 border-2 flex items-center justify-center ${
              speaking
                ? 'border-wt-yellow bg-wt-yellow text-wt-black animate-pulse'
                : listening
                ? 'border-wt-red bg-wt-red text-wt-black animate-pulse'
                : 'border-wt-yellow bg-wt-black text-wt-yellow'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
          </div>
          <div>
            <div className="font-mono text-xs font-black uppercase text-wt-white flex items-center gap-2">
              <span>SAFEHISAAB VOICE AI AGENT</span>
              {speaking && (
                <span className="text-[9px] px-1.5 py-0.5 bg-wt-yellow text-wt-black font-bold flex items-center gap-1">
                  <Radio className="w-3 h-3" /> SPEAKING
                </span>
              )}
              {listening && (
                <span className="text-[9px] px-1.5 py-0.5 bg-wt-red text-wt-black font-bold">
                  LISTENING...
                </span>
              )}
            </div>
            <div className="font-mono text-[10px] text-wt-gray uppercase">
              LIVE SPEECH-TO-TEXT + SPOKEN VOICE REPLY · {guardrailTag}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              if (speaking) stopSpeaking();
              setMuted(!muted);
            }}
            title={muted ? 'Unmute Voice' : 'Mute Voice'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 mr-1 text-wt-red" /> : <Volume2 className="w-3.5 h-3.5 mr-1 text-wt-yellow" />}
            {muted ? 'MUTED' : 'AUDIO ON'}
          </Button>
          {speaking && (
            <Button variant="danger" size="sm" onClick={stopSpeaking}>
              STOP VOICE
            </Button>
          )}
        </div>
      </div>

      {/* Spoken Agent Reply Box */}
      <div className="p-4 border border-wt-white/25 bg-wt-black font-mono text-xs space-y-2">
        <div className="flex items-center justify-between text-[10px] text-wt-yellow uppercase font-bold">
          <span>AGENT VOICE OUTPUT</span>
          <button
            type="button"
            onClick={() => speakText(reply)}
            className="hover:underline cursor-pointer"
          >
            [ REPLAY VOICE ]
          </button>
        </div>
        <p className="text-wt-white leading-relaxed">{reply}</p>
      </div>

      {/* Mic + Text Input Controls */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          variant={listening ? 'danger' : 'primary'}
          size="md"
          disabled={!speechSupported || busy}
          onClick={toggleMic}
          className="shrink-0"
        >
          {listening ? <MicOff className="w-4 h-4 mr-2" /> : <Mic className="w-4 h-4 mr-2" />}
          {listening ? 'STOP MIC' : speechSupported ? 'SPEAK TO AGENT' : 'MIC UNSUPPORTED'}
        </Button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendToVoiceAgent(transcript);
          }}
          className="flex-1 flex gap-2"
        >
          <input
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Speak with mic or type a question for the Voice Agent..."
            className="flex-1 bg-wt-black border-2 border-wt-white/40 text-wt-white font-mono text-xs px-3 py-2 outline-none focus:border-wt-yellow"
          />
          <Button type="submit" variant="secondary" size="md" disabled={busy || !transcript.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>

      {/* Quick Judge Demo Voice Prompts */}
      {!compact && (
        <div className="flex flex-wrap gap-2 pt-1">
          {quickVoicePrompts.map((p) => (
            <button
              key={p}
              type="button"
              disabled={busy}
              onClick={() => sendToVoiceAgent(p)}
              className="px-2.5 py-1 border border-wt-white/30 bg-wt-black hover:border-wt-yellow text-wt-gray hover:text-wt-yellow font-mono text-[10px] uppercase transition-colors cursor-pointer"
            >
              ▶ {p}
            </button>
          ))}
        </div>
      )}
    </GlassCard>
  );
};
