import React from 'react';
import Image from 'next/image';
import { IoInformationCircleSharp } from 'react-icons/io5';
import { BsArrowRepeat } from 'react-icons/bs';
import { PiNavigationArrowFill } from 'react-icons/pi';
import { FaSearch } from 'react-icons/fa';
import microphoneIcon from 'libs/shared/ui/src/assets/microphone-icon.png';

type ModalState = 'closed' | 'permission' | 'listening' | 'processing' | 'confirmation' | 'error' | 'permission-denied';

interface VoiceNavigationModalContentProps {
  modalState: ModalState;
  transcript: string;
  interimTranscript: string;
  identifiedAction: string;
  countdown: number;
  errorMessage: string;
  onClose: () => void;
  onRequestPermission: () => void;
  onClearPermissionState: () => void;
  onRetry: () => void;
  onStopRedirect: () => void;
}

const VoiceNavigationModalContent: React.FC<VoiceNavigationModalContentProps> = ({
  modalState,
  transcript,
  interimTranscript,
  identifiedAction,
  countdown,
  errorMessage,
  onClose,
  onRequestPermission,
  onClearPermissionState,
  onRetry,
  onStopRedirect
}) => {
  switch (modalState) {
    case 'permission':
      return (
        <div className="voice-nav-permission">
          <span className="permission-icon">
            <img src={microphoneIcon.src} alt="Microphone" width={28} height={35} />
          </span>
          <h3>Microphone Access Required</h3>
          <p>Please allow microphone access to use voice navigation. Click "Allow" when your browser asks for permission.</p>
          <div className="permission-note">
            <div className="info-icon"><IoInformationCircleSharp size={20}/>
            </div>
            <span>Your voice data is processed locally and never stored or transmitted.</span>
          </div>
          <div className="permission-actions">
            <button className="voice-nav-cancel" onClick={onClose}>
              Cancel
            </button>
            <button className="voice-nav-request-permission text-nowrap" onClick={onRequestPermission}>
                <Image
                  src={microphoneIcon}
                  alt="Microphone"
                  width={20}
                  height={20}
                  style={{ objectFit: 'contain', display: 'inline-block', verticalAlign: 'middle', marginRight: '8px' }}
                /> Request Permission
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
            <button className="voice-nav-try-again" onClick={onRequestPermission}>
            <BsArrowRepeat /> Retry
            </button>
            <button className="voice-nav-cancel" onClick={onClearPermissionState}>
              Reset Permissions
            </button>
            <button className="voice-nav-cancel" onClick={onClose}>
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
                style={{ objectFit: 'contain', filter: 'brightness(0) invert(1)' }}
              />
            </button>
            {/* <div className="voice-nav-pulse-rings">
              <div className="pulse-ring"></div>
              <div className="pulse-ring"></div>
              <div className="pulse-ring"></div>
            </div> */}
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
                <span className="category-icon-voice"><PiNavigationArrowFill size={20}/>
                </span>
                <span>Navigation</span>
              </div>
              <div className="category-examples ">
                <span className='blue'>"Go to Dashboard"</span>
                <span className='blue'>"Open new-rfq"</span>
                <span className='blue'>"Open disputes"</span>
              </div>
            </div>
            <div className="category-section-2">
              <div className="category-header green">
                <span className="category-icon-voice"><FaSearch size={20} />
                </span>
                <span>Search</span>
              </div>
              <div className="category-examples green">
                <span className='green'>"Search products"</span>
                {/* <span className='green'>"Find suppliers"</span> */}
                <span className='green'>"Search for mango"</span>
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
            <button className="voice-nav-stop-redirect" onClick={onStopRedirect}>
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
            <button className="voice-nav-cancel" onClick={onClose}>
              Cancel
            </button>
            <button className="voice-nav-try-again" onClick={onRetry}>
              Try Again
            </button>
          </div>
        </div>
      );

    default:
      return null;
  }
};

export default VoiceNavigationModalContent;
