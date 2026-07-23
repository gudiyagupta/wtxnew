'use client';

import { useRef } from 'react';
import styles from './HeroSection.module.css';

const VIDEO_SRC =
    'https://wtx-frontend-assets.s3.us-east-1.amazonaws.com/rendered_video.mp4';

export default function HeroVideoEmbed() {
    const videoRef = useRef<HTMLVideoElement>(null);

    const handleEnded = () => {
        const video = videoRef.current;
        if (!video) return;
        video.currentTime = 0;
        void video.play();
    };

    return (
        <div className={styles.videoEmbed}>
            <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                onEnded={handleEnded}
                aria-label="Seller demo video"
                controls
            >
                <source src={VIDEO_SRC} type="video/mp4" />
            </video>
        </div>
    );
};
