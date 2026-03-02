'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { IoInformationCircleSharp } from "react-icons/io5";
import { BsArrowRepeat } from "react-icons/bs";
import { PiNavigationArrowFill } from "react-icons/pi";
import { FaSearch } from "react-icons/fa";
import { 
  VoiceNavigationHandler,
  validateNavigationRequest,
  type NavigationResult
} from '../../utils/voiceNavigationHandler';
import './VoiceNavigation.css';
import Cookies from 'js-cookie';
import { TOP_MICROPHONE_URL } from 'apps/seller/constants/env';
import { VOICE_ICON } from 'libs/shared/new-rfq/assets';
import microphoneIcon from 'libs/shared/ui/src/assets/microphone-icon.png';

interface VoiceNavigationProps {
  onClose?: () => void;
}

interface VoiceResponse {
  success: boolean;
  message: string;
  instructions: {
    redirect: boolean;
    redirect_path: string;
    execute: boolean;
    execution: string;
    execution_helper: string;
  };
}

type ModalState = 'closed' | 'permission' | 'listening' | 'processing' | 'confirmation' | 'error' | 'permission-denied';

const VoiceNavigation: React.FC<VoiceNavigationProps> = ({ onClose }) => {
  const router = useRouter();
  const [modalState, setModalState] = useState<ModalState>('closed');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [countdown, setCountdown] = useState(5);
  const [identifiedAction, setIdentifiedAction] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [hasPermission, setHasPermission] = useState<boolean | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('voiceNavPermission');
      return stored ? stored === 'true' : null;
    }
    return null;
  });
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const redirectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const navigationHandlerRef = useRef<VoiceNavigationHandler | null>(null);
  const currentTranscriptRef = useRef<string>('');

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
        setModalState('listening');
        // Auto-stop after 10 seconds of no speech
        silenceTimeoutRef.current = setTimeout(() => {
          recognitionInstance.stop();
        }, 10000);
      };

      recognitionInstance.onresult = (event) => {
        let interimText = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += transcript;
          } else {
            interimText += transcript;
          }
        }

        // Update transcript state for display
        setTranscript(finalText);
        setInterimTranscript(interimText);
        
        // Update the ref with current transcript for processing
        if (finalText.trim()) {
          currentTranscriptRef.current = finalText.trim();
        }

        // Clear silence timeout if we got speech
        if ((finalText.trim() || interimText.trim()) && silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }

        // Auto-stop if user pauses for 3 seconds after speaking
        if (finalText.trim()) {
          if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
          }
          silenceTimeoutRef.current = setTimeout(() => {
            recognitionInstance.stop();
          }, 2000);
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setTimeout(() => {
            setModalState('permission-denied');
            setHasPermission(false);
          }, 0);
        } else if (event.error !== 'aborted') {
          setTimeout(() => {
            setModalState('error');
            setErrorMessage('Speech recognition failed. Please try again.');
          }, 0);
        }
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }
        
        // Auto-process command when recognition ends
        setTimeout(() => {
          // Use the ref to get the current transcript value
          const currentTranscript = currentTranscriptRef.current;
          if (currentTranscript) {
            processVoiceCommand(currentTranscript);
          } else {
            setModalState('error');
            setErrorMessage('No speech detected. Please try again.');
          }
        }, 100);
      };

      setRecognition(recognitionInstance);
      recognitionRef.current = recognitionInstance;
    }

    return () => {
      clearAllTimeouts();
    };
  }, []); // Empty dependency array is intentional - we only want to initialize once

  // Initialize portal container
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Create or get portal container
      let container = document.getElementById('voice-nav-portal');
      if (!container) {
        container = document.createElement('div');
        container.id = 'voice-nav-portal';
        container.style.position = 'fixed';
        container.style.top = '0';
        container.style.left = '0';
        container.style.zIndex = '999999';
        document.body.appendChild(container);
      }
      setPortalContainer(container);
    }

    return () => {
      // Clean up portal container on unmount
      const container = document.getElementById('voice-nav-portal');
      if (container && container.children.length === 0) {
        document.body.removeChild(container);
      }
    };
  }, []);

  // Initialize navigation handler
  useEffect(() => {
    const isAuthenticated = !!Cookies.get('accessToken');

    navigationHandlerRef.current = new VoiceNavigationHandler({
      router,
      isAuthenticated,
      onNavigationStart: (route) => {
        console.log(`Voice navigation: Starting navigation to ${route}`);
      },
      onNavigationComplete: (route) => {
        console.log(`Voice navigation: Successfully navigated to ${route}`);
        // Use setTimeout to avoid state update during render
        setTimeout(() => {
          toast.success('Navigation completed');
        }, 0);
      },
      onNavigationError: (error) => {
        console.error(`Voice navigation error: ${error}`);
        // Use setTimeout to avoid state update during render
        setTimeout(() => {
          toast.error(`Navigation failed: ${error}`);
        }, 0);
      },
      onAuthRequired: () => {
        // Use setTimeout to avoid state update during render
        setTimeout(() => {
          toast.error('Please log in to access this feature');
          window.location.href = '/login';
        }, 0);
      }
    });
  }, [router]);

  const clearAllTimeouts = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (countdownRef.current) {
      clearTimeout(countdownRef.current);
    }
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    if (redirectTimeoutRef.current) {
      clearTimeout(redirectTimeoutRef.current);
    }
  };

  const recreateRecognition = () => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();

      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      recognitionInstance.maxAlternatives = 1;

      recognitionInstance.onstart = () => {
        setIsListening(true);
        setModalState('listening');
        // Auto-stop after 10 seconds of no speech
        silenceTimeoutRef.current = setTimeout(() => {
          recognitionInstance.stop();
        }, 10000);
      };

      recognitionInstance.onresult = (event) => {
        let interimText = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += transcript;
          } else {
            interimText += transcript;
          }
        }

        // Update transcript state for display
        setTranscript(finalText);
        setInterimTranscript(interimText);
        
        // Update the ref with current transcript for processing
        if (finalText.trim()) {
          currentTranscriptRef.current = finalText.trim();
        }

        // Clear silence timeout if we got speech
        if ((finalText.trim() || interimText.trim()) && silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }

        // Auto-stop if user pauses for 3 seconds after speaking
        if (finalText.trim()) {
          if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
          }
          silenceTimeoutRef.current = setTimeout(() => {
            recognitionInstance.stop();
          }, 2000);
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setTimeout(() => {
            setModalState('permission-denied');
            setHasPermission(false);
          }, 0);
        } else if (event.error !== 'aborted') {
          setTimeout(() => {
            setModalState('error');
            setErrorMessage('Speech recognition failed. Please try again.');
          }, 0);
        }
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }
        
        // Auto-process command when recognition ends
        setTimeout(() => {
          // Use the ref to get the current transcript value
          const currentTranscript = currentTranscriptRef.current;
          if (currentTranscript) {
            processVoiceCommand(currentTranscript);
          } else {
            setModalState('error');
            setErrorMessage('No speech detected. Please try again.');
          }
        }, 100);
      };

      setRecognition(recognitionInstance);
      recognitionRef.current = recognitionInstance;
      return recognitionInstance;
    }
    return null;
  };

  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setHasPermission(true);
      // Store permission in localStorage
      localStorage.setItem('voiceNavPermission', 'true');
      startListening();
    } catch (error) {
      console.error('Microphone permission denied:', error);
      setHasPermission(false);
      // Store denied permission in localStorage
      localStorage.setItem('voiceNavPermission', 'false');
      setModalState('permission-denied');
    }
  };

  const startListening = () => {
    if (!isListening) {
      // Reset transcript state for new session
      setTranscript('');
      setInterimTranscript('');
      currentTranscriptRef.current = '';
      setModalState('listening');
      
      // Recreate recognition instance for clean restart
      const newRecognition = recreateRecognition();
      if (newRecognition) {
        try {
          newRecognition.start();
        } catch (error) {
          console.error('Error starting recognition:', error);
          setModalState('error');
          setErrorMessage('Failed to start voice recognition. Please try again.');
        }
      } else {
        setModalState('error');
        setErrorMessage('Speech recognition not supported in this browser.');
      }
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      setIsListening(false);
      recognition.stop();
    }
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }

    // Use setTimeout to avoid state updates during render
    setTimeout(() => {
      // If we have transcript, process it, otherwise show error
      if (transcript.trim()) {
        processVoiceCommand(transcript);
      } else {
        setModalState('error');
        setErrorMessage('No speech detected. Please try again.');
      }
    }, 0);
  };

  const processVoiceCommand = async (text: string) => {
    if (!text.trim()) {
      setTimeout(() => {
        setModalState('error');
        setErrorMessage('No speech detected. Please try again.');
      }, 0);
      return;
    }

    setTimeout(() => {
      setModalState('processing');
    }, 0);

    try {
      const response = await fetch(TOP_MICROPHONE_URL as string, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          types: 'seller',
          text: text.trim(),
          platform: 'WEB_APP'
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: VoiceResponse = await response.json();

      const hasInstructions = !!data?.instructions;
      const hasRedirectPath = !!data?.instructions?.redirect_path;

      if ((data.success && hasInstructions) || hasRedirectPath) {
        const { instructions } = data;

        // Validate navigation request
        const isAuthenticated = !!Cookies.get('accessToken');
        let routeKey = '';
        let searchTerm = '';
        let redirectPath = '';

        if (instructions.execute && instructions.execution === 'search') {
          // Handle search execution
          routeKey = 'search_product';
          searchTerm = instructions.execution_helper;
          setIdentifiedAction(`Searching for "${searchTerm}"`);
        } else if (instructions.redirect || hasRedirectPath) {
          // Handle redirect navigation
          const trimmedPath = instructions.redirect_path.trim();
          const normalizedPath = trimmedPath.startsWith('/')
            ? trimmedPath
            : `/${trimmedPath}`;
          const requiresAuth = normalizedPath === '/app' || normalizedPath.startsWith('/app/');

          if (requiresAuth && !isAuthenticated) {
            setTimeout(() => {
              setModalState('error');
              setErrorMessage('Authentication required');
              toast.error('Please log in to access this feature');
            }, 0);
            return;
          }

          redirectPath = normalizedPath;
          const cleanedLabel = trimmedPath
            .trim()
            .replace(/^\/+/, '')
            .replace(/[\/_-]+/g, ' ')
            .trim();
          setIdentifiedAction(cleanedLabel ? `Opening ${cleanedLabel}` : 'Opening requested page');
        }

        // Validate the navigation request
        const validation = redirectPath
          ? { valid: true }
          : validateNavigationRequest(routeKey, isAuthenticated);

        if (!validation.valid) {
          setTimeout(() => {
            setModalState('error');
            setErrorMessage(validation.error || 'Navigation not available');
            if (validation.requiresAuth) {
              toast.error('Please log in to access this feature');
            } else {
              toast.error(validation.error || 'Navigation failed');
            }
          }, 0);
          return;
        }

        // Store navigation data for execution
        (window as any).__voiceNavData = { routeKey, searchTerm, redirectPath };

        // Show confirmation state with setTimeout to avoid render conflicts
        setTimeout(() => {
          setModalState('confirmation');
          setCountdown(5);

          // Start countdown
          const countdownInterval = setInterval(() => {
            setCountdown((prev) => {
              if (prev <= 1) {
                clearInterval(countdownInterval);
                executeNavigation();
                return 0;
              }
              return prev - 1;
            });
          }, 1000);

          countdownRef.current = countdownInterval;
        }, 0);

        } else {
          setTimeout(() => {
            setModalState('error');
            setErrorMessage('Command not recognized. Please try again.');
            toast.error('Command not recognized. Please try again.');
          }, 0);
        }
      } catch (error) {
        console.error('Error processing voice command:', error);
        setTimeout(() => {
          setModalState('error');
          setErrorMessage('Failed to process voice command. Please try again.');
          toast.error('Failed to process voice command. Please try again.');
        }, 0);
      }
  };

  const executeNavigation = useCallback(async () => {
    const navData = (window as any).__voiceNavData;
    if (!navData || !navigationHandlerRef.current) {
      // Use setTimeout to avoid state update during render
      setTimeout(() => {
        setModalState('error');
        setErrorMessage('Navigation data not available');
      }, 0);
      return;
    }

    const { routeKey, searchTerm, redirectPath } = navData;

    try {
      let result: NavigationResult;
      
      if (searchTerm) {
        // Handle search navigation
        result = await navigationHandlerRef.current.navigateToSearch(searchTerm);
      } else if (redirectPath) {
        // Handle dynamic path navigation
        window.location.href = redirectPath;
        result = {
          success: true,
          message: `Successfully navigated to ${redirectPath}`,
          route: redirectPath
        };
      } else {
        // Handle regular route navigation
        result = await navigationHandlerRef.current.navigateToRoute(routeKey);
      }

      if (result.success) {
        // Navigation successful - close modal
        setTimeout(() => {
          handleClose();
        }, 100); // Small delay to ensure navigation completes
      } else {
        // Navigation failed - show error
        setTimeout(() => {
          setModalState('error');
          setErrorMessage(result.error || 'Navigation failed');
          if (result.requiresAuth) {
            toast.error('Authentication required');
          } else {
            toast.error(result.message);
          }
        }, 0);
      }
    } catch (error) {
      console.error('Navigation execution error:', error);
      setTimeout(() => {
        setModalState('error');
        setErrorMessage('Navigation failed. Please try again.');
        toast.error('Navigation error occurred');
      }, 0);
    } finally {
      // Clean up navigation data
      delete (window as any).__voiceNavData;
    }
  }, []);

  const handleClose = () => {
    clearAllTimeouts();
    setModalState('closed');
    setIsListening(false);
    setTranscript('');
    setInterimTranscript('');
    currentTranscriptRef.current = '';
    setCountdown(5);
    setIdentifiedAction('');
    setErrorMessage('');

    // Clean up navigation data
    delete (window as any).__voiceNavData;

    if (onClose) {
      onClose();
    }
  };

  const handleMicClick = useCallback(() => {
    setTimeout(() => {
      // Check localStorage for permission state
      const storedPermission = localStorage.getItem('voiceNavPermission');
      const permissionState = storedPermission ? storedPermission === 'true' : null;
      
      if (permissionState === null) {
        setModalState('permission');
      } else if (permissionState === true) {
        startListening();
      } else {
        setModalState('permission-denied');
      }
    }, 0);
  }, [hasPermission]);

  const handleRetry = useCallback(() => {
    setTimeout(() => {
      setModalState('closed');
      setTranscript('');
      setInterimTranscript('');
      currentTranscriptRef.current = '';
      setErrorMessage('');
      setIsListening(false);

      // Clear any existing recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      setTimeout(() => {
        // Check localStorage for permission state
        const storedPermission = localStorage.getItem('voiceNavPermission');
        const permissionState = storedPermission ? storedPermission === 'true' : null;
        
        if (permissionState === true) {
          startListening();
        } else if (permissionState === false) {
          setModalState('permission-denied');
        } else {
          setModalState('permission');
        }
      }, 200);
    }, 0);
  }, [hasPermission]);

  const handleStopRedirect = useCallback(() => {
    if (countdownRef.current) {
      clearTimeout(countdownRef.current);
    }
    setTimeout(() => {
      setModalState('closed');
      handleClose();
    }, 0);
  }, []);

  const clearPermissionState = useCallback(() => {
    localStorage.removeItem('voiceNavPermission');
    setHasPermission(null);
    setModalState('permission');
  }, []);

  const renderModalContent = () => {
    switch (modalState) {
      case 'permission':
        return (
          <div className="voice-nav-permission">
            <div className="permission-icon">
              <Image
                src={microphoneIcon}
                alt="Microphone"
                width={64}
                height={64}
                style={{ objectFit: 'contain' }}
              />
            </div>
            <h3>Microphone Access Required</h3>
            <p>Please allow microphone access to use voice navigation. Click "Allow" when your browser asks for permission.</p>
            <div className="permission-note">
              <div className="info-icon"><IoInformationCircleSharp size={20}/>
              </div>
              <span>Your voice data is processed locally and never stored or transmitted.</span>
            </div>
            <div className="permission-actions">
              <button className="voice-nav-request-permission" onClick={requestMicrophonePermission}>
                  <Image
                    src={microphoneIcon}
                    alt="Microphone"
                    width={20}
                    height={20}
                    style={{ objectFit: 'contain', display: 'inline-block', verticalAlign: 'middle', marginRight: '8px' }}
                  /> Request Permission
              </button>
              <button className="voice-nav-cancel" onClick={handleClose}>
                Cancel
              </button>
            </div>
          </div>
        );

      case 'permission-denied':
        return (
          <div className="voice-nav-permission-denied">
            <div className="error-icon">
              <div className="warning-triangle">⚠</div>
            </div>
            <h3>Microphone Access Denied</h3>
            <p>Please enable microphone permissions to use voice commands.</p>
            <div className="permission-actions">
              <button className="voice-nav-try-again" onClick={requestMicrophonePermission}>
              <BsArrowRepeat /> Retry
              </button>
              <button className="voice-nav-cancel" onClick={clearPermissionState}>
                Reset Permissions
              </button>
              <button className="voice-nav-cancel" onClick={handleClose}>
                Cancel
              </button>
            </div>
          </div>
        );

      case 'listening':
        return (
          <div className="voice-nav-listening">
            <div className="voice-nav-mic-container">
              <button className="voice-nav-mic-button active">
                <Image
                  src={microphoneIcon}
                  alt="Microphone"
                  width={32}
                  height={32}
                  className="voice-nav-mic-white"
                  style={{ objectFit: 'contain' }}
                />
              </button>
              <div className="voice-nav-pulse-rings">
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
              </div>
            </div>

            <div className="listening-status">
              <span className="listening-icon">
                <Image
                  src={microphoneIcon}
                  alt="Microphone"
                  width={20}
                  height={20}
                  style={{ objectFit: 'contain' }}
                />
              </span>
              <span>Listening for voice commands...</span>
            </div>
            <p className="voice-nav-subtitle">Speak clearly and naturally</p>

            {/* Voice Pattern Indicator */}
            <div className="voice-nav-pattern">
              <div className="voice-bar"></div>
              <div className="voice-bar"></div>
              <div className="voice-bar"></div>
              <div className="voice-bar"></div>
              <div className="voice-bar"></div>
              <div className="voice-bar"></div>
            </div>

            {/* Live Transcription */}
            <div className="voice-nav-transcript">
              <h4>Live transcription:</h4>
              <p>
                {transcript || interimTranscript || 'Speak now...'}
                {interimTranscript && <span className="interim"> {interimTranscript}</span>}
              </p>
            </div>

            {/* Command Categories */}
            <div className="voice-nav-categories">
              <div className="category-section">
                <div className="category-header blue">
                  <span className="category-icon"><PiNavigationArrowFill size={20}/>
                  </span>
                  <span>Navigation</span>
                </div>
                <div className="category-examples ">
                  <span className='blue'>"Go to Dashboard"</span>
                  <span className='blue'>"Open RFQ"</span>
                  {/* <span className='blue'>"Show Analytics"</span> */}
                </div>
              </div>
              <div className="category-section-2">
                <div className="category-header green">
                  <span className="category-icon"><FaSearch size={20} />
                  </span>
                  <span>Search</span>
                </div>
                <div className="category-examples green">
                  {/* <span className='green'>"Search products"</span> */}
                  {/* <span className='green'>"Find suppliers"</span> */}
                  <span className='green'>"Show recent RFQs"</span>
                </div>
              </div>
            </div>

          </div>
        );

      case 'processing':
        return (
          <div className="voice-nav-processing">
            <div className="processing-spinner">
              <div className="spinner"></div>
            </div>
            <h3>Processing your command...</h3>
            <p>Please wait while we understand your request</p>
          </div>
        );

      case 'confirmation':
        return (
          <div className="voice-nav-confirmation">
            <div className="confirmation-icon">
              <div className="checkmark">✓</div>
            </div>
            <h3>Command Recognized!</h3>
            <div className="command-display">
              <p>You said:</p>
              <div className="command-text">"{transcript}"</div>
              <p>Action:</p>
              <div className="action-text">{identifiedAction}</div>
            </div>

            <div className="countdown-section">
              <div className="countdown-circle">
                <span className="countdown-number">{countdown}</span>
              </div>
              <p>Redirecting in {countdown} seconds...</p>
            </div>

            <div className="confirmation-actions">
              <button className="voice-nav-stop-redirect" onClick={handleStopRedirect}>
                Stop
              </button>
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="voice-nav-error">
            <div className="error-icon">
              <div className="warning-triangle">⚠</div>
            </div>
            <h3>Speech Not Recognized</h3>
            <p>{errorMessage}</p>
            <div className="error-actions">
              <button className="voice-nav-try-again" onClick={handleRetry}>
                <span><BsArrowRepeat /></span> Try Again
              </button>
              <button className="voice-nav-cancel" onClick={handleClose}>
                Cancel
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* Microphone Button */}
      {/* <button
        className="voice-nav-trigger"
        onClick={handleMicClick}
        title="Voice Navigation"
      >
        <Image
          src={microphoneIcon}
          alt="Microphone"
          width={18}
          height={18}
          style={{ objectFit: 'contain' }}
        />
      </button> */}
      <img src={VOICE_ICON.src} alt="Voice Navigation" width={26} height={26}
       onClick={handleMicClick}
       title="Voice Navigation"
       />

      {/* Modal using Portal */}
      {modalState !== 'closed' && portalContainer && createPortal(
        <div className="voice-nav-overlay">
          <div className="voice-nav-modal">
            <div className="voice-nav-header">
              <h3 className="voice-nav-title">Voice Navigation</h3>
              <button className="voice-nav-close" onClick={handleClose}>
                <X size={20} />
              </button>
            </div>
            <div className="voice-nav-content">
              {renderModalContent()}
            </div>
          </div>
        </div>,
        portalContainer
      )}
    </>
  );
};

export default VoiceNavigation;
