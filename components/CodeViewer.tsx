import React from 'react';
import { ProjectFile } from '../types';
import { Copy, Check } from 'lucide-react';

interface CodeViewerProps {
  file: ProjectFile | null;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ file }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (file) {
      navigator.clipboard.writeText(file.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!file) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 bg-gray-900">
        <div className="text-center">
          <p className="mb-2 text-xl font-medium">Select a file to view content</p>
          <p className="text-sm opacity-60">Generated Python project files will appear here</p>
        </div>
      </div>
    );
  }

  // Simple content rendering logic
  // In a real app we might use a heavy library like react-syntax-highlighter
  // Here we keep it lightweight but styled nicely.
  
  return (
    <div className="flex flex-col h-full bg-gray-900">
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-800 bg-gray-950">
        <div className="flex items-center space-x-2">
           <span className="text-sm font-mono text-gray-400">{file.path}</span>
        </div>
        <button 
          onClick={handleCopy}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-all flex items-center space-x-2 text-xs"
        >
          {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      
      <div className="flex-1 overflow-auto relative">
        <pre className="p-6 text-sm font-mono leading-relaxed text-gray-300">
          <code>{file.content}</code>
        </pre>
      </div>
    </div>
  );
};