import React from 'react';
import { NeetAILogo } from '../assets/NeetAILogo';
import { SparklesIcon } from './icons/SparklesIcon';

interface WelcomeScreenProps {
  onPromptClick: (prompt: string) => void;
}

const examplePrompts = [
  {
    title: "Explain a concept",
    prompt: "Explain the process of meiosis with diagrams.",
  },
  {
    title: "Generate practice questions",
    prompt: "Give me 5 multiple choice questions on the topic of Newton's Laws of Motion.",
  },
  {
    title: "Create a study plan",
    prompt: "Create a one-week study plan for revising Organic Chemistry.",
  },
  {
    title: "Clarify a doubt",
    prompt: "What is the difference between molarity and molality?",
  },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onPromptClick }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="max-w-2xl mx-auto">
        <div className="inline-block p-4 rounded-full bg-gradient-to-br from-blue-500/10 to-transparent mb-8">
          <NeetAILogo className="w-48 h-auto" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-gray-500 mb-4 animate-fade-in-up">
          Hello, future doctor!
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-12 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          How can I help you prepare for the NEET exam today?
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {examplePrompts.map((item, index) => (
            <button
              key={item.title}
              onClick={() => onPromptClick(item.prompt)}
              className="bg-white/5 border border-white/10 rounded-lg p-4 text-left hover:bg-white/20 hover:border-white/20 transform hover:-translate-y-1 transition-all duration-300"
              style={{ animation: `fade-in-up 0.5s ${0.4 + index * 0.1}s ease-out forwards`, opacity: 0 }}
            >
              <h3 className="font-semibold text-gray-200">{item.title}</h3>
              <p className="text-gray-400 text-sm">{item.prompt}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Add keyframes for animations
const style = document.createElement('style');
style.innerHTML = `
  @keyframes fade-in-up {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  .animate-fade-in-up {
    animation: fade-in-up 0.5s ease-out forwards;
  }
`;
document.head.appendChild(style);