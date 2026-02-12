import React, { useState, useEffect } from 'react';
import { FileExplorer } from './components/FileExplorer';
import { CodeViewer } from './components/CodeViewer';
import { generatePythonProject } from './services/geminiService';
import { ProjectStructure, ProjectFile, AppState } from './types';
import { Terminal, Send, Loader2, Sparkles, AlertCircle } from 'lucide-react';

const App = () => {
  const [prompt, setPrompt] = useState('');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [project, setProject] = useState<ProjectStructure | null>(null);
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setAppState(AppState.GENERATING);
    setError(null);
    
    try {
      const data = await generatePythonProject(prompt);
      setProject(data);
      if (data.files.length > 0) {
        // Try to select README.md first, else main.py, else first file
        const readme = data.files.find(f => f.path.toLowerCase().includes('readme'));
        const main = data.files.find(f => f.path.toLowerCase().includes('main.py'));
        setSelectedFile(readme || main || data.files[0]);
      }
      setAppState(AppState.VIEWING);
    } catch (err: any) {
      setError(err.message || "Something went wrong while generating the project.");
      setAppState(AppState.ERROR);
    }
  };

  const reset = () => {
    setAppState(AppState.IDLE);
    setProject(null);
    setSelectedFile(null);
    setError(null);
    setPrompt('');
  };

  return (
    <div className="flex h-screen w-screen bg-black overflow-hidden font-sans text-gray-200">
      
      {/* Sidebar / File Explorer */}
      <div className={`w-64 border-r border-gray-800 flex flex-col transition-all duration-300 ${appState === AppState.IDLE ? 'w-0 opacity-0 overflow-hidden' : 'w-72 opacity-100'}`}>
        {project ? (
          <FileExplorer 
            files={project.files} 
            selectedFile={selectedFile} 
            onSelectFile={setSelectedFile}
            projectName={project.projectName}
          />
        ) : (
            <div className="h-full bg-gray-950" />
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Top Navigation Bar */}
        <div className="h-14 border-b border-gray-800 flex items-center justify-between px-6 bg-gray-950">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Terminal size={20} className="text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">Python Architect AI</h1>
          </div>
          
          {appState === AppState.VIEWING && (
             <button 
               onClick={reset}
               className="text-xs font-medium text-gray-400 hover:text-white transition-colors"
             >
               New Project
             </button>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden relative bg-gray-900">
          
          {/* IDLE STATE: Hero & Input */}
          {appState === AppState.IDLE && (
            <div className="absolute inset-0 flex items-center justify-center p-6 bg-gradient-to-b from-gray-900 to-black">
              <div className="max-w-2xl w-full text-center space-y-8">
                <div className="space-y-4">
                   <div className="inline-flex items-center justify-center p-4 bg-indigo-500/10 rounded-full mb-4 ring-1 ring-indigo-500/20">
                     <Sparkles size={48} className="text-indigo-400" />
                   </div>
                   <h2 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
                     What do you want to build?
                   </h2>
                   <p className="text-lg text-gray-400 max-w-xl mx-auto">
                     Describe your Python project idea, and I'll generate the complete file structure, code, and requirements instantly.
                   </p>
                </div>

                <form onSubmit={handleGenerate} className="relative max-w-xl mx-auto group">
                   <input 
                     type="text" 
                     className="w-full bg-gray-800/50 border border-gray-700 text-white text-lg rounded-xl pl-6 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-500 transition-all shadow-xl group-hover:bg-gray-800"
                     placeholder="e.g., A web scraper for finance news..."
                     value={prompt}
                     onChange={(e) => setPrompt(e.target.value)}
                     autoFocus
                   />
                   <button 
                     type="submit"
                     disabled={!prompt.trim()}
                     className="absolute right-3 top-3 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white rounded-lg transition-colors"
                   >
                     <Send size={20} />
                   </button>
                </form>

                <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                   <div className="p-4 rounded-xl border border-gray-800 bg-gray-900/50 hover:bg-gray-800 transition-colors cursor-pointer" onClick={() => setPrompt("A Flask API for a Todo list app with SQLite")}>
                      <h3 className="font-semibold text-white mb-1">Web API</h3>
                      <p className="text-sm text-gray-500">Flask REST API with database integration</p>
                   </div>
                   <div className="p-4 rounded-xl border border-gray-800 bg-gray-900/50 hover:bg-gray-800 transition-colors cursor-pointer" onClick={() => setPrompt("Data analysis script for analyzing customer churn csv")}>
                      <h3 className="font-semibold text-white mb-1">Data Science</h3>
                      <p className="text-sm text-gray-500">Pandas & Matplotlib analysis scripts</p>
                   </div>
                   <div className="p-4 rounded-xl border border-gray-800 bg-gray-900/50 hover:bg-gray-800 transition-colors cursor-pointer" onClick={() => setPrompt("Discord bot that responds to jokes")}>
                      <h3 className="font-semibold text-white mb-1">Automation</h3>
                      <p className="text-sm text-gray-500">Bots, scrapers, and utility scripts</p>
                   </div>
                </div>
              </div>
            </div>
          )}

          {/* GENERATING STATE */}
          {appState === AppState.GENERATING && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-50">
               <Loader2 size={48} className="text-indigo-500 animate-spin mb-6" />
               <h3 className="text-2xl font-bold text-white mb-2">Architecting your project...</h3>
               <p className="text-gray-400">Thinking about file structure, dependencies, and logic.</p>
            </div>
          )}

          {/* VIEWING STATE */}
          {appState === AppState.VIEWING && (
            <CodeViewer file={selectedFile} />
          )}

          {/* ERROR STATE */}
          {appState === AppState.ERROR && (
             <div className="absolute inset-0 flex items-center justify-center p-6 bg-gray-900">
               <div className="max-w-md w-full text-center bg-gray-950 border border-red-900/50 rounded-2xl p-8">
                 <div className="inline-flex items-center justify-center p-3 bg-red-900/20 rounded-full mb-4">
                   <AlertCircle size={32} className="text-red-500" />
                 </div>
                 <h3 className="text-xl font-bold text-white mb-2">Generation Failed</h3>
                 <p className="text-gray-400 mb-6">{error}</p>
                 <button 
                   onClick={() => setAppState(AppState.IDLE)}
                   className="px-6 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
                 >
                   Try Again
                 </button>
               </div>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default App;