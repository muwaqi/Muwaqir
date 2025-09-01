
import React from 'react';

// This is an SVG representation of the provided NEET.AI logo for better scalability and styling.
export const NeetAILogo: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        viewBox="0 0 400 100" 
        xmlns="http://www.w3.org/2000/svg" 
        className={className}
        aria-label="NEET.AI Logo"
    >
        <defs>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="0%" style={{stopColor: 'rgba(59, 130, 246, 0.6)'}} />
                <stop offset="100%" style={{stopColor: 'rgba(59, 130, 246, 0)'}} />
            </radialGradient>
            <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>

        <g filter="url(#neon-glow)">
            {/* Brain Icon Background */}
            <circle cx="50" cy="50" r="40" fill="none" stroke="#3B82F6" strokeWidth="3" />

            {/* Brain lines */}
            <path d="M50 25 C35 25, 30 40, 40 40 C30 40, 30 60, 40 60 C35 60, 30 75, 50 75" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
            <path d="M50 25 C65 25, 70 40, 60 40 C70 40, 70 60, 60 60 C65 60, 70 75, 50 75" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
            <path d="M50 25 V 75" fill="none" stroke="#3B82F6" strokeWidth="2" />
            <path d="M40 40 C45 45, 45 55, 40 60" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
            <path d="M60 40 C55 45, 55 55, 60 60" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Text */}
        <text 
            x="110" 
            y="68" 
            fontFamily="Inter, sans-serif" 
            fontSize="50" 
            fontWeight="bold" 
            fill="#3B82F6" 
            letterSpacing="2"
            filter="url(#neon-glow)"
        >
            NEET.AI
        </text>
    </svg>
);
