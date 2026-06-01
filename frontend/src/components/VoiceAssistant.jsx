import React, { useState, useEffect, useRef } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { FaMicrophone, FaMicrophoneSlash, FaVolumeUp } from 'react-icons/fa';

const VoiceAssistant = () => {
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಕೃಷಿ ಸಹಾಯಕಿ. ದಯವಿಟ್ಟು ಮೈಕ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಮಾತನಾಡಿ.' } // Hello! I am your farming assistant. Please click mic and speak.
  ]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const chatEndRef = useRef(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, listening, transcript]);

  useEffect(() => {
    if (!listening && transcript) {
      handleUserQuery(transcript);
      resetTranscript();
    }
  }, [listening, transcript]);

  const speakKannada = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Load all available voices and select Kannada or fallback to default
      const voices = window.speechSynthesis.getVoices();
      const knVoice = voices.find(v => v.lang.includes('kn') || v.lang.includes('KN'));
      
      if (knVoice) {
        utterance.voice = knVoice;
        utterance.lang = 'kn-IN';
      } else {
        // Fallback to default but set lang
        utterance.lang = 'kn-IN';
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.error('Speech synthesis error:', e);
        setIsSpeaking(false);
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleUserQuery = async (query) => {
    if (!query.trim()) return;

    setMessages(prev => [...prev, { type: 'user', text: query }]);

    let responseText = 'ಕ್ಷಮಿಸಿ, ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.'; // Sorry, I didn't understand. Please say it again.
    const queryLower = query.toLowerCase();

    // Expanded keyword matches for maximum accuracy in both Kannada and English
    const isPriceQuery = queryLower.includes('ಬೆಲೆ') || 
                         queryLower.includes('ದರ') || 
                         queryLower.includes('price') || 
                         queryLower.includes('rate') || 
                         queryLower.includes('cost') || 
                         queryLower.includes('mandi') || 
                         queryLower.includes('market') || 
                         queryLower.includes('tomato') || 
                         queryLower.includes('ಟೊಮೆಟೊ');

    const isWeatherQuery = queryLower.includes('ಹವಾಮಾನ') || 
                           queryLower.includes('ಮಳೆ') || 
                           queryLower.includes('ಬಿಸಿಲು') || 
                           queryLower.includes('weather') || 
                           queryLower.includes('rain') || 
                           queryLower.includes('climate') || 
                           queryLower.includes('temp') || 
                           queryLower.includes('temperature');

    const isDiseaseQuery = queryLower.includes('ರೋಗ') || 
                           queryLower.includes('ಮದ್ದು') || 
                           queryLower.includes('disease') || 
                           queryLower.includes('blight') || 
                           queryLower.includes('mildew');

    const isFertilizerQuery = queryLower.includes('ಗೊಬ್ಬರ') || 
                              queryLower.includes('fertilizer') || 
                              queryLower.includes('urea') || 
                              queryLower.includes('NPK');

    if (isPriceQuery) {
      responseText = 'ಇಂದು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಟೊಮೆಟೊ ಬೆಲೆ ಪ್ರತಿ ಕೆಜಿಗೆ 35 ರೂಪಾಯಿ ಮತ್ತು ಆಲೂಗಡ್ಡೆ ಬೆಲೆ 25 ರೂಪಾಯಿ ಇದೆ.'; // Today tomato is 35 and potato is 25 rs.
    } else if (isWeatherQuery) {
      responseText = 'ಇಂದು ವಾತಾವರಣವು ಉತ್ತಮವಾಗಿದೆ. ಹಗುರವಾದ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆಯಿದೆ.'; // Today weather is good. Likely light rain.
    } else if (isDiseaseQuery) {
      responseText = 'ನಿಮ್ಮ ಬೆಳೆಯ ಎಲೆಯ ಫೋಟೋವನ್ನು ರೋಗ ಪತ್ತೆ ಹಚ್ಚುವ ವಿಭಾಗದಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ನಾನು ತಕ್ಷಣವೇ ಚಿಕಿತ್ಸೆ ಸೂಚಿಸುತ್ತೇನೆ.'; 
    } else if (isFertilizerQuery) {
      responseText = 'ನಿಮ್ಮ ಮಣ್ಣಿಗೆ ಯೂರಿಯಾ ಮತ್ತು ಕಾಂಪೋಸ್ಟ್ ಗೊಬ್ಬರಗಳನ್ನು ಬಳಸಲು ಶಿಫಾರಸು ಮಾಡುತ್ತೇನೆ.';
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { type: 'bot', text: responseText }]);
      speakKannada(responseText);
    }, 1000);
  };

  const toggleListen = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      // Listen to Kannada primarily, which natively recognizes English keywords too
      SpeechRecognition.startListening({ language: 'kn-IN', continuous: false });
    }
  };

  // Pre-load voices so they are ready when the user speaks
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="container">
        <div className="page-header">
          <h2>🎙️ Voice Assistant</h2>
          <p>Your browser does not support speech recognition. Try Google Chrome.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>🎙️ ಕೃಷಿ ಸಹಾಯಕಿ (Voice Assistant)</h2>
        <p>Speak in Kannada for quick farming assistance</p>
      </div>

      <div className="form-container" style={{ display: 'flex', flexDirection: 'column', height: '60vh', padding: 0, overflow: 'hidden' }}>
        
        {/* Chat Header */}
        <div style={{ padding: '15px 20px', background: '#2d7a3e', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaVolumeUp className={isSpeaking ? "animate-pulse" : ""} size={20} />
          </div>
          <h3 style={{ margin: 0, fontSize: '18px', color: 'white' }}>AI ಕೃಷಿ ಸಹಾಯಕಿ</h3>
        </div>

        {/* Chat Messages */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', background: '#f8f9fa', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{ 
                maxWidth: '80%', padding: '12px 16px', borderRadius: '15px', 
                background: msg.type === 'user' ? '#2d7a3e' : '#fff',
                color: msg.type === 'user' ? '#fff' : '#333',
                border: msg.type === 'user' ? 'none' : '1px solid #ddd',
                borderBottomRightRadius: msg.type === 'user' ? '0' : '15px',
                borderBottomLeftRadius: msg.type === 'user' ? '15px' : '0',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
              }}>
                <p style={{ margin: 0, fontSize: '16px', lineHeight: '1.5' }}>{msg.text}</p>
              </div>
            </div>
          ))}
          
          {listening && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{ maxWidth: '80%', padding: '12px 16px', borderRadius: '15px', background: '#d4edda', border: '1px solid #c3e6cb', color: '#155724', borderBottomLeftRadius: '0' }}>
                <p style={{ margin: 0, fontSize: '14px', fontStyle: 'italic' }}>ಆಲಿಸುತ್ತಿದ್ದೇನೆ... (Listening...)</p>
                {transcript && <p style={{ margin: '5px 0 0 0', fontSize: '15px', fontWeight: 'bold' }}>{transcript}</p>}
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Mic Button Area */}
        <div style={{ padding: '20px', background: '#fff', borderTop: '1px solid #ddd', display: 'flex', justifyContent: 'center' }}>
          <button 
            onClick={toggleListen}
            style={{
              width: '70px', height: '70px', borderRadius: '50%', border: 'none',
              background: listening ? '#c44536' : '#2d7a3e',
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
              transform: listening ? 'scale(1.05)' : 'scale(1)',
              transition: 'all 0.3s ease'
            }}
          >
            {listening ? <FaMicrophoneSlash size={30} /> : <FaMicrophone size={30} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
