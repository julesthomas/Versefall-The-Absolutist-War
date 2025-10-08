import React from 'react';

interface StoryBlockProps {
  text: string;
}

const StoryBlock: React.FC<StoryBlockProps> = ({ text }) => {
  return (
    <div className="bg-black/50 border-2 border-amber-600/50 p-4 mb-6 animate-fade-in-up">
      <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-xl">{text}</p>
    </div>
  );
};

export default StoryBlock;