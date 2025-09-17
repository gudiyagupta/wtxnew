'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, X, Volume2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './VoiceNavigation.css';

interface VoiceNavigationProps {
  onClose?: () => void;
}

interface VoiceResponse {
  success: boolean;
  message: string;
  intructions: {  // Note: API returns 'intructions' (missing 's')
    redirect: boolean;
    redirect_path: string;
    execute: boolean;
    execution: string;
    execution_helper: string;
  };
}

const VoiceNavigation: React.FC<VoiceNavigationProps> = ({ onClose }) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successAction, setSuccessAction] = useState('');
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      recognitionInstance.maxAlternatives = 1;

      recognitionInstance.onstart = () => {
        setIsListening(true);
      };

      recognitionInstance.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setTranscript(finalTranscript);
        setInterimTranscript(interimTranscript);
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error !== 'aborted') {
          toast.error('Speech recognition error. Please try again.');
        }
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
      recognitionRef.current = recognitionInstance;
    } else {
      toast.error('Speech recognition is not supported in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (countdownRef.current) {
        clearTimeout(countdownRef.current);
      }
    };
  }, []);

  const startListening = () => {
    if (recognition && !isListening) {
      setTranscript('');
      setInterimTranscript('');
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  const processVoiceCommand = async (text: string) => {
    if (!text.trim()) {
      toast.error('Please provide a voice command');
      return;
    }

    setIsProcessing(true);
    
    try {
      const response = await fetch('https://dev-ai-top-microphone.worldtradex.com/route_intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          types: 'buyer',
          text: text.trim()
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Voice API Error:', { status: response.status, response: errorText });
        throw new Error(`HTTP error! status: ${response.status}, response: ${errorText}`);
      }

      const data: VoiceResponse = await response.json();
      
      if (data.success && data.intructions) {
        const { intructions } = data;
        
        // Show success state
        setShowSuccess(true);
        setSuccessAction(getActionDescription(intructions));
        
        // Start countdown
        setCountdown(3);
        const countdownInterval = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(countdownInterval);
              executeNavigation(intructions);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        
      } else {
        console.error('Voice API returned unsuccessful response:', data);
        toast.error(data.message || 'Failed to process voice command');
      }
    } catch (error) {
      console.error('Error processing voice command:', error);
      
      // More specific error messages
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        toast.error('Network error. Please check your internet connection and try again.');
      } else if (error instanceof Error) {
        toast.error(`API Error: ${error.message}`);
      } else {
        toast.error('Failed to process voice command. Please try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getActionDescription = (intructions: VoiceResponse['intructions']): string => {
    if (intructions.execute && intructions.execution === 'search') {
      return `Searching for "${intructions.execution_helper}"`;
    } else if (intructions.redirect) {
      return `Opening ${intructions.redirect_path.charAt(0).toUpperCase() + intructions.redirect_path.slice(1)}`;
    }
    return 'Processing command';
  };

  const executeNavigation = (intructions: VoiceResponse['intructions']) => {
    if (intructions.execute && intructions.execution === 'search') {
      // Navigate to search page with the product name
      const searchTerm = encodeURIComponent(intructions.execution_helper);
      window.location.href = `/search-page/${searchTerm}`;
    } else if (intructions.redirect) {
      // Navigate to the specified page
      const path = intructions.redirect_path === 'dashboard' 
        ? '/app/dashboard' 
        : `/app/${intructions.redirect_path}`;
      router.push(path);
    }
    
    // Close the modal after navigation
    handleClose();
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsListening(false);
    setIsProcessing(false);
    setTranscript('');
    setInterimTranscript('');
    setShowSuccess(false);
    setCountdown(0);
    
    if (recognition) {
      recognition.stop();
    }
    
    if (countdownRef.current) {
      clearTimeout(countdownRef.current);
    }
    
    if (onClose) {
      onClose();
    }
  };

  const handleSubmit = () => {
    if (transcript.trim()) {
      processVoiceCommand(transcript);
    } else {
      toast.error('No voice input detected. Please try speaking again.');
    }
  };


  return (
    <>
      {/* Microphone Button */}
      <button
        className="voice-nav-trigger"
        onClick={() => setIsOpen(true)}
        title="Voice Navigation"
      >
        <Mic size={18} />
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="voice-nav-overlay" onClick={handleClose}>
          <div className="voice-nav-modal" onClick={(e) => e.stopPropagation()}>
            <div className="voice-nav-header">
              <h3 className="voice-nav-title">Voice Navigation</h3>
              <button className="voice-nav-close" onClick={handleClose}>
                <X size={20} />
              </button>
            </div>

            <div className="voice-nav-content">
              {!showSuccess ? (
                <>
                  {/* Microphone Circle */}
                  <div className={`voice-nav-mic-container ${isListening ? 'listening' : ''}`}>
                    <button
                      className={`voice-nav-mic-button ${isListening ? 'active' : ''}`}
                      onClick={isListening ? stopListening : startListening}
                      disabled={isProcessing}
                    >
                      {isListening ? <MicOff size={32} /> : <Mic size={32} />}
                    </button>
                    {isListening && (
                      <div className="voice-nav-pulse-rings">
                        <div className="pulse-ring"></div>
                        <div className="pulse-ring"></div>
                        <div className="pulse-ring"></div>
                      </div>
                    )}
                  </div>

                  {/* Status Text */}
                  <p className="voice-nav-status">
                    {isProcessing 
                      ? 'Processing your command...' 
                      : isListening 
                        ? 'Listening for voice commands...' 
                        : 'Speak clearly and naturally'
                    }
                  </p>

                  {/* Live Transcription */}
                  {(transcript || interimTranscript) && (
                    <div className="voice-nav-transcript">
                      <h4>Live transcription:</h4>
                      <p>
                        {transcript}
                        <span className="interim">{interimTranscript}</span>
                      </p>
                    </div>
                  )}

                  {/* Voice Pattern Indicator */}
                  {isListening && (
                    <div className="voice-nav-pattern">
                      <div className="voice-bar"></div>
                      <div className="voice-bar"></div>
                      <div className="voice-bar"></div>
                      <div className="voice-bar"></div>
                      <div className="voice-bar"></div>
                      <div className="voice-bar"></div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="voice-nav-actions">
                    <div className="voice-nav-suggestions">
                      <div className="suggestion-group">
                        <Volume2 size={16} />
                        <span>Navigation</span>
                      </div>
                      <div className="suggestion-items">
                        <span>"Go to Dashboard"</span>
                        <span>"Open RFQ"</span>
                        <span>"Show Analytics"</span>
                      </div>
                    </div>
                    <div className="voice-nav-suggestions">
                      <div className="suggestion-group">
                        <Volume2 size={16} />
                        <span>Search</span>
                      </div>
                      <div className="suggestion-items">
                        <span>"Search products"</span>
                        <span>"Find suppliers"</span>
                        <span>"Show recent RFQs"</span>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  {transcript && !isListening && (
                    <button
                      className="voice-nav-submit"
                      onClick={handleSubmit}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="animate-spin" size={16} />
                          Processing...
                        </>
                      ) : (
                        'Execute Command'
                      )}
                    </button>
                  )}


                  {/* Stop Listening Button */}
                  {isListening && (
                    <button
                      className="voice-nav-stop"
                      onClick={stopListening}
                    >
                      Stop Listening
                    </button>
                  )}
                </>
              ) : (
                /* Success State */
                <div className="voice-nav-success">
                  <div className="success-icon">
                    <div className="checkmark">✓</div>
                  </div>
                  <h3>Command Recognized!</h3>
                  <p>You said:</p>
                  <div className="command-text">"{transcript}"</div>
                  <p>Action:</p>
                  <div className="action-text">{successAction}</div>
                  <div className="countdown-container">
                    <div className="countdown-circle">
                      <span className="countdown-number">{countdown}</span>
                    </div>
                    <p>Redirecting in {countdown} seconds...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceNavigation;
