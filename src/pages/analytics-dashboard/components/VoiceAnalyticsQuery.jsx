import React, { useState, useEffect, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';  // adjust path as needed


const VoiceAnalyticsQuery = ({ onVoiceQuery, currentLanguage = 'en' }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [aiModel, setAiModel] = useState('grok'); // Default to Grok
  const [commandHistory, setCommandHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    setIsSupported('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
    if (isSupported) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = currentLanguage === 'hi' ? 'hi-IN' :
                       currentLanguage === 'te' ? 'te-IN' : 'en-US'; // Updated to en-US for broader support
      recognitionRef.current.continuous = true; // Enable continuous listening
      recognitionRef.current.interimResults = true; // Real-time updates
    }
  }, [currentLanguage, isSupported]);

  const voiceCommands = {
    hi: {
      examples: [
        'इस माह का राजस्व दिखाएं', 'ग्राहक संलग्नता रिपोर्ट', 'भुगतान की स्थिति क्या है', 'पिछले सप्ताह का डेटा'
      ],
      listening: 'सुन रहा हूँ...',
      speak: 'बोलें',
      notSupported: 'वॉयस मान्यता समर्थित नहीं है',
      requirements: 'माइक्रोफोन और आधुनिक ब्राउज़र की आवश्यकता है'
    },
    te: {
      examples: [
        'ఈ నెల రెవెన్యూ చూపించు', 'కస్టమర్ ఎంగేజ్‌మెంట్ రిపోర్ట్', 'పేమెంట్ స్టేటస్ ఏమిటి', 'గత వారం డేటా'
      ],
      listening: 'ఆలోచిస్తున్నాను...',
      speak: 'పలికండి',
      notSupported: 'వాయిస్ గుర్తింపు మద్దతు లేదు',
      requirements: 'మైక్రోఫోన్ మరియు ఆధునిక బ్రౌజర్ అవసరం'
    },
    en: {
      examples: [
        'Show this month revenue', 'Customer engagement report', 'What is payment status', 'Last week data',
        'Analyze sales trends', 'Summarize customer feedback', 'Generate a report'
      ],
      listening: 'Listening...',
      speak: 'Speak',
      notSupported: 'Voice recognition not supported',
      requirements: 'Requires a microphone and a modern browser (e.g., Chrome, Edge)'
    }
  };

  const startListening = () => {
    if (!isSupported || isListening) return;

    const recognition = recognitionRef.current;
    setIsListening(true);
    setTranscript('');
    setError(null);

    recognition.onstart = () => {
      console.log('Voice recognition started');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          setTranscript(prev => prev + event.results[i][0].transcript);
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(prev => prev + interimTranscript);
      processVoiceCommand(prev + interimTranscript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(`Error: ${event.error}. Please retry or check microphone permissions.`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start().catch(err => {
      setError('Failed to start recognition. Check browser permissions.');
      setIsListening(false);
    });
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const processVoiceCommand = (command) => {
    if (!command) return;
    const lowerCommand = command.toLowerCase().trim();
    let queryType = 'general';
    let timeRange = 'month';

    if (lowerCommand.includes('revenue') || lowerCommand.includes('sales')) queryType = 'revenue';
    else if (lowerCommand.includes('customer') || lowerCommand.includes('engagement')) queryType = 'customer';
    else if (lowerCommand.includes('payment') || lowerCommand.includes('status')) queryType = 'payment';
    else if (lowerCommand.includes('message') || lowerCommand.includes('chat')) queryType = 'message';
    else if (lowerCommand.includes('report') || lowerCommand.includes('analyze')) queryType = 'report';

    if (lowerCommand.includes('today')) timeRange = 'today';
    else if (lowerCommand.includes('week')) timeRange = 'week';
    else if (lowerCommand.includes('month')) timeRange = 'month';
    else if (lowerCommand.includes('year')) timeRange = 'year';

    const newCommand = { command, queryType, timeRange, language: currentLanguage, aiModel, timestamp: new Date().toISOString() };
    setCommandHistory(prev => [newCommand, ...prev.slice(0, 5)]); // Limit to 5 recent commands
    if (onVoiceQuery) {
      setIsLoading(true);
      onVoiceQuery(newCommand).finally(() => setIsLoading(false));
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualQuery.trim()) {
      processVoiceCommand(manualQuery);
      setManualQuery('');
    }
  };

  const currentLang = voiceCommands[currentLanguage] || voiceCommands.en;

  if (!isSupported) {
    return (
      <div className="bg-card border border-border rounded-lg p-4 shadow-card">
        <div className="flex items-center space-x-2 mb-2">
          <Icon name="MicOff" size={18} color="var(--color-muted-foreground)" strokeWidth={2} />
          <p className="text-sm text-muted-foreground font-body">
            {currentLang.notSupported}
          </p>
        </div>
        <div className="text-xs text-muted-foreground">
          {currentLang.requirements}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-4 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Icon name="Mic" size={18} color="var(--color-primary)" strokeWidth={2} />
          <h3 className="text-sm font-heading font-medium text-foreground">
            Voice & AI Query
          </h3>
        </div>
        <div className="flex space-x-2">
          <select
            value={aiModel}
            onChange={(e) => setAiModel(e.target.value)}
            className="p-1 border border-border rounded bg-background text-sm"
          >
            <option value="grok">Grok (xAI)</option>
            <option value="chatgpt">ChatGPT (OpenAI)</option>
            <option value="gemini">Gemini (Google)</option>
            <option value="perplexity">Perplexity</option>
          </select>
          <Button
            variant={isListening ? "destructive" : "primary"}
            size="sm"
            iconName={isListening ? "MicOff" : "Mic"}
            iconPosition="left"
            onClick={isListening ? stopListening : startListening}
            disabled={isLoading}
            className={isListening ? 'pulse-voice' : ''}
          >
            {isLoading ? 'Processing...' : isListening ? currentLang.listening : currentLang.speak}
          </Button>
        </div>
      </div>

      {transcript && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 mb-4">
          <div className="flex items-start space-x-2">
            <Icon name="MessageSquare" size={16} color="var(--color-primary)" strokeWidth={2} className="mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-primary font-body">
                You said: "{transcript}"
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-2 mb-4 text-sm text-destructive">
          {error} <Button variant="ghost" size="xs" onClick={startListening}>Retry</Button>
        </div>
      )}

      <form onSubmit={handleManualSubmit} className="space-y-2 mb-4">
        <div className="grid grid-cols-1 gap-2">
          <input
            value={manualQuery}
            onChange={(e) => setManualQuery(e.target.value)}
            placeholder="Enter your query (e.g., 'Show revenue for this month')"
            className="w-full"
          />

          <Button type="submit" variant="outline" size="sm" disabled={isLoading}>
            {isLoading ? 'Submitting...' : 'Submit'}
          </Button>
        </div>
      </form>

      {commandHistory.length > 0 && (
        <div className="space-y-2 mb-4">
          <p className="text-xs text-muted-foreground">Recent Commands:</p>
          {commandHistory.map((cmd, idx) => (
            <div key={idx} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
              <span className="text-xs text-muted-foreground">{cmd.command} ({cmd.timestamp})</span>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => processVoiceCommand(cmd.command)}
                disabled={isLoading}
              >
                Re-run
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <p className="text-xs text-muted-foreground font-caption">
          Example Queries:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {currentLang.examples.map((example, index) => (
            <button
              key={index}
              onClick={() => processVoiceCommand(example)}
              className="text-left p-2 bg-muted/50 hover:bg-muted rounded-lg transition-colors duration-200 animate-scale"
            >
              <div className="flex items-center space-x-2">
                <Icon name="MessageCircle" size={14} color="var(--color-muted-foreground)" strokeWidth={2} />
                <span className="text-xs text-muted-foreground font-body">
                  "{example}"
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center space-x-2">
          <Icon name="Info" size={14} color="var(--color-muted-foreground)" strokeWidth={2} />
          <p className="text-xs text-muted-foreground font-caption">
            {currentLang.requirements}. Supports {Object.keys(voiceCommands).join(', ')}. Voice access requires microphone permission.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VoiceAnalyticsQuery;
