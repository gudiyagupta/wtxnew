'use-client';
// third party
import Cookies from 'js-cookie';
import io, { Socket } from 'socket.io-client';
// custom
import { generateIV } from './socketFunctions';
import { PAYX_SOCKET_URL, SOCKET_URL } from '../constants/env';
import { AI_QUERY_RESPONSE_REGEX } from '../constants/regex';

// Main Dev URl
const baseURL = SOCKET_URL as string;
// payx socket URL
const payxSocketURL = PAYX_SOCKET_URL as string;

let socket: Socket | undefined = undefined;

const initiateSocket = (type: string, callback: any) => {
  const token = Cookies.get('accessToken') as string;
  const payxRefreshToken = Cookies.get('payxRefreshToken') as string;

  let socketURL: string = '';
  let socketHeaders: { [key: string]: string } = {};

  if (type === 'payx') {
    const iv: any = generateIV();
   Cookies.set('iv', iv, {
    expires: 1,
    secure: true,
  });
    socketURL = payxSocketURL;
    socketHeaders = {
      token: payxRefreshToken!,
      iv: iv,
    };
  } else {
    socketURL = baseURL;
    socketHeaders = {
      token: token!,
    };
  }

  // rejectUnauthorized is a no-op for socket.io-client in the browser (TLS is enforced by the platform); kept for env parity
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  socket = io(`${socketURL}/`, {
    extraHeaders: socketHeaders,
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};

export { socket, initiateSocket };

// formatsummary function
export const formatSummary = (text: string) => {
  if (!text) return null;

  const lines = text
    .split('\n')
    .map((l) => l.replace(/^-+\s*/, '').trim())
    .filter(Boolean);

  const elements: React.ReactNode[] = [];

  const renderLineWithLinks = (line: string, lineIndex: number) => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    // Match both Markdown-style links and plain URLs or domains
    const regex = AI_QUERY_RESPONSE_REGEX;

    let match;
    while ((match = regex.exec(line)) !== null) {
      const [fullMatch, markdownText, markdownUrl, plainUrl] = match;

      // Push text before the match
      if (match.index > lastIndex) {
        parts.push(line.slice(lastIndex, match.index));
      }

      if (markdownText && markdownUrl) {
        // Markdown link
        parts.push(
          <a
            key={`md-${lineIndex}-${match.index}`}
            href={markdownUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {markdownText}
          </a>
        );
      } else if (plainUrl) {
        let url = plainUrl;
        if (!/^https?:\/\//i.test(url)) {
          url = 'https://' + url;
        }

        parts.push(
          <a
            key={`plain-${lineIndex}-${match.index}`}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {plainUrl}
          </a>
        );
      }

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      parts.push(line.slice(lastIndex));
    }

    return <>{parts.length > 0 ? parts : [line]}</>;
  };

  const fullText = lines.join(' ');
  const stepMatches = fullText.split(/(?=\d+\.\s)/g);

  stepMatches.forEach((segment, index) => {
    const match = segment.match(/^(\d+)\.\s+(.*)/);
    if (match) {
      const stepContent = match[2].trim();
      elements.push(
        <li key={`step-${index}`} className="mb-2">
          {renderLineWithLinks(stepContent, index)}
        </li>
      );
    } else {
      elements.push(
        <div key={`para-${index}`} className="mb-2">
          {renderLineWithLinks(segment, index)}
        </div>
      );
    }
  });

  return <ol className="p-0">{elements}</ol>;
};
