
import React from 'react';

// This is an SVG representation of the provided WaniSoftTec logo
export const WaniSoftTecLogo: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`flex items-center space-x-4 ${className}`}>
        <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M45.625 53.75V40.625C45.625 38.6304 44.8346 36.7145 43.4348 35.3147C42.035 33.9149 40.119 33.125 38.125 33.125H10.625V6.25H38.125L53.125 21.25V53.75H45.625Z" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M38.125 6.25V21.25H53.125" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M31.875 43.125C34.2593 43.125 36.25 41.1343 36.25 38.75C36.25 36.3657 34.2593 34.375 31.875 34.375C29.4907 34.375 27.5 36.3657 27.5 38.75C27.5 41.1343 29.4907 43.125 31.875 43.125Z" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M36.875 48.125C36.875 45.4022 34.6978 43.125 31.875 43.125C29.0522 43.125 26.875 45.4022 26.875 48.125" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M24.375 35.625L21.875 33.125" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M21.875 41.875L24.375 39.375" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M39.375 35.625L41.875 33.125" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M41.875 41.875L39.375 39.375" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <div>
            <p className="text-gray-400 text-sm">Powered by</p>
            <p className="text-white text-2xl font-bold">WaniSoftTec</p>
            <p className="text-gray-400 text-sm">Smart Code. Bold Design.</p>
        </div>
    </div>
);
