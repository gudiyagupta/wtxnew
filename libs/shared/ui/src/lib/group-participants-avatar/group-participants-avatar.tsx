'use client';

import React from 'react';
import styles from './group-participants-avatar.module.css';

export type RawParticipant = {
  businessName?: string | null;
  name?: string | null;
  fullName?: string | null;
  profilePicture?: string | null;
  avatar?: string | null;
  avatarUrl?: string | null;
  image?: string | null;
  profileImage?: string | null;
};

type ParticipantsInput =
  | RawParticipant[]
  | Record<string, RawParticipant | null | undefined>
  | null
  | undefined;

type NormalizedParticipant = {
  businessName: string;
  image: string;
};

const AVATAR_COLORS = [
  '#1D4ED8',
  '#0F766E',
  '#C2410C',
  '#A16207',
  '#7E22CE',
  '#BE123C',
  '#0E7490',
  '#4D7C0F',
];

const getInitials = (name: string) => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'NA';
  return parts.length === 1 
    ? parts[0].slice(0, 2).toUpperCase() 
    : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getColor = (name: string) => 
  AVATAR_COLORS[
    (name || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % AVATAR_COLORS.length
  ];

const toNormalized = (participants: ParticipantsInput): NormalizedParticipant[] => {
  if (!participants) return [];

  const collect = (p: RawParticipant | null | undefined) => {
    if (!p) return null;
    const businessName = p.businessName || p.name || p.fullName || 'NA';
    const image = p.profilePicture || p.avatar || p.avatarUrl || p.image || p.profileImage || '';
    return (businessName !== 'NA' || image) ? { businessName, image } : null;
  };

  if (Array.isArray(participants)) {
    return participants.map(collect).filter(Boolean) as NormalizedParticipant[];
  }

  const roleOrder = ['buyer', 'seller', 'gox', 'transx', 'ppd'] as const;
  const ordered: RawParticipant[] = [];

  roleOrder.forEach((role) => {
    const participant = participants[role];
    if (participant) ordered.push(participant);
  });

  Object.keys(participants).forEach((key) => {
    const participant = participants[key];
    if (!roleOrder.includes(key as (typeof roleOrder)[number]) && participant) {
      ordered.push(participant);
    }
  });

  return ordered.map(collect).filter(Boolean) as NormalizedParticipant[];
};

export type ParticipantAvatarProps = {
  name?: string | null;
  image?: string | null;
  size?: number;
  className?: string;
  borderColor?: string;
  alt?: string;
};

export const ParticipantAvatar = ({
  name,
  image,
  size = 40,
  className = '',
  borderColor = '#ffffff',
  alt = 'Avatar',
}: ParticipantAvatarProps) => {
  const safeName = (name || '').trim() || 'NA';
  const fontSize = Math.max(11, Math.round(size * 0.34));
  const borderWidth = Math.max(1, Math.round(size * 0.06));

  return (
    <div
      className={`${styles.singleAvatarRoot} ${className}`.trim()}
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 0 ${borderWidth}px ${borderColor}`,
        backgroundColor: image ? '#ffffff' : getColor(safeName),
        clipPath: 'circle(50% at 50% 50%)',
        WebkitMaskImage: '-webkit-radial-gradient(white, black)',
      }}
      title={safeName}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={alt} className={styles.singleAvatarImg} />
      ) : (
        <div className={styles.singleAvatarFallback} style={{ fontSize }}>
          {getInitials(safeName)}
        </div>
      )}
    </div>
  );
};

export type GroupParticipantsAvatarProps = {
  participants?: ParticipantsInput;
  fallbackName?: string;
  size?: number;
  className?: string;
};

export const GroupParticipantsAvatar = ({
  participants,
  fallbackName = 'Group',
  size = 48,
  className = '',
}: GroupParticipantsAvatarProps) => {
  const visible = toNormalized(participants).slice(0, 4);
  const main = visible[0];
  const count = visible.length;

  if (!main) {
    return (
      <ParticipantAvatar
        name={fallbackName}
        size={size}
        className={className}
        alt={fallbackName}
      />
    );
  }

  if (count === 1) {
    return (
      <ParticipantAvatar
        name={main.businessName}
        image={main.image}
        size={size}
        className={className}
        alt={main.businessName}
      />
    );
  }

  const segmentMap = {
    2: [{ left: 0, top: 0, width: 50, height: 100 }, { left: 50, top: 0, width: 50, height: 100 }],
    3: [{ left: 0, top: 0, width: 50, height: 100 }, { left: 50, top: 0, width: 50, height: 50 }, { left: 50, top: 50, width: 50, height: 50 }],
    4: [{ left: 0, top: 0, width: 50, height: 50 }, { left: 50, top: 0, width: 50, height: 50 }, { left: 0, top: 50, width: 50, height: 50 }, { left: 50, top: 50, width: 50, height: 50 }],
  };
  const segments = segmentMap[count as 2 | 3 | 4] || segmentMap[4];
  const shellBorder = Math.max(1, Math.round(size * 0.06));
  const tileFontSize = Math.max(9, Math.round(size * (count >= 4 ? 0.22 : 0.27)));

  return (
    <div
      className={`${styles.groupShell} ${className}`.trim()}
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 0 ${shellBorder}px #ffffff`,
        backgroundColor: '#ffffff',
      }}
      title={visible.map((p) => p.businessName).join(', ')}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          clipPath: 'circle(50% at 50% 50%)',
          WebkitMaskImage: '-webkit-radial-gradient(white, black)',
          isolation: 'isolate',
        }}
      >
        {visible.map((participant, index) => {
          const segment = segments[index];
          return (
            <div
              key={`${participant.businessName}-${index}`}
              title={participant.businessName}
              style={{
                position: 'absolute',
                left: `${segment.left}%`,
                top: `${segment.top}%`,
                width: `${segment.width}%`,
                height: `${segment.height}%`,
                overflow: 'hidden',
                boxSizing: 'border-box',
                border: '1px solid #ffffff',
              }}
            >
              {participant.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={participant.image}
                  alt={participant.businessName}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    fontFamily: 'DM Sans, sans-serif',
                    backgroundColor: getColor(participant.businessName),
                    fontSize: tileFontSize,
                  }}
                >
                  {getInitials(participant.businessName)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
