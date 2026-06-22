'use client';

import { useRef } from 'react';
import styles from './HeroSection.module.css';

const VIDEO_SRC =
    'https://synthesia-ttv-data.s3-eu-west-1.amazonaws.com/video_data/71f9e8b4-2a97-4358-9a11-e359e28894ea/transfers/rendered_video.mp4';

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
