import React, { useState } from 'react';
import { Folder, FileCode, Copy, Check, Download, Info } from 'lucide-react';
import { pythonCodeFiles, CodeFile } from '../py_project_code';

export default function FileViewer() {
  const [selectedFile, setSelectedFile] = useState<CodeFile>(pythonCodeFiles.find(f => f.name === 'main.py') || pythonCodeFiles[0]);
  const [copied, setCopied] = useState<boolean>(false);
  const [hoveredFile, setHoveredFile] = useState<string | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (file: CodeFile) => {
    const blob = new Blob([file.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadProjectZip = () => {
    // We can prompt download of individual files, or construct a combined text batch
    alert("Project Pack Ready! To export the complete Python project:\n\n1. You can download each file individually using the download button in the file inspector.\n2. Or create the folders 'src', 'dataset', 'models' in VS Code, and copy paste these scripts directly.\n\nAll scripts contain robust, fully-functioning academic code tailored for B.Tech AIML!");
  };

  return (
    <div id="file-viewer-root" className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full min-h-[500px]">
      {/* File Tree Sidebar */}
      <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800">
            <h3 className="font-mono text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              Project Explorer
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
              PEP8 Compliant
            </span>
          </div>

          <div className="space-y-4">
            {/* Folder 1: root */}
            <div>
              <div className="flex items-center space-x-2 text-zinc-300 font-mono text-sm py-1 font-semibold">
                <Folder className="w-4 h-4 text-emerald-400" />
                <span>opencv_face_recognition/</span>
              </div>
              
              <div className="pl-4 space-y-1.5 mt-1">
                {/* Requirements & Main */}
                {pythonCodeFiles.filter(f => !f.path.includes('/')).map(file => (
                  <button
                    key={file.name}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full flex items-center justify-between text-left font-mono text-xs px-2.5 py-1.5 rounded transition ${
                      selectedFile.name === file.name
                        ? 'bg-emerald-500/10 text-emerald-300 border-l border-emerald-500 font-medium'
                        : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <FileCode className="w-3.5 h-3.5 flex-shrink-0 text-zinc-500" />
                      <span className="truncate">{file.name}</span>
                    </div>
                  </button>
                ))}

                {/* Subfolder: Src */}
                <div className="pt-2">
                  <div className="flex items-center space-x-2 text-zinc-400 font-mono text-xs py-1">
                    <Folder className="w-3.5 h-3.5 text-emerald-500/70" />
                    <span>src/</span>
                  </div>
                  <div className="pl-4 space-y-1.5 mt-1 border-l border-zinc-800">
                    {pythonCodeFiles.filter(f => f.path.startsWith('src/')).map(file => (
                      <button
                        key={file.name}
                        onClick={() => setSelectedFile(file)}
                        className={`w-full flex items-center justify-between text-left font-mono text-xs px-2.5 py-1.5 rounded transition ${
                          selectedFile.name === file.name
                            ? 'bg-emerald-500/10 text-emerald-300 border-l border-emerald-500 font-medium'
                            : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <FileCode className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                          <span className="truncate">{file.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Placeholders for visual representation */}
                <div className="pt-2">
                  <div className="flex items-center space-x-2 text-zinc-500 font-mono text-xs py-1">
                    <Folder className="w-3.5 h-3.5 text-zinc-600" />
                    <span>dataset/</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 font-mono pl-6 italic">
                    (Auto-created subfolders per subject)
                  </p>
                </div>

                <div className="pt-1">
                  <div className="flex items-center space-x-2 text-zinc-500 font-mono text-xs py-1">
                    <Folder className="w-3.5 h-3.5 text-zinc-600" />
                    <span>models/</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 font-mono pl-6 italic">
                    (Stores trained .yml and maps)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action helper */}
        <div className="pt-4 border-t border-zinc-800 mt-6 space-y-3">
          <div className="flex items-start space-x-2 bg-emerald-500/5 border border-emerald-500/10 p-2.5 rounded-lg text-zinc-400 text-[11px] leading-relaxed">
            <Info className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>
              This codebase has been optimized for student submission. Use the copy or download buttons to export them.
            </span>
          </div>
          
          <button
            onClick={handleDownloadProjectZip}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Academic Pack</span>
          </button>
        </div>
      </div>

      {/* Code Editor Preview */}
      <div className="lg:col-span-3 flex flex-col bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
        {/* Editor Tab Header */}
        <div className="flex items-center justify-between bg-zinc-900 border-b border-zinc-800 px-4 py-3">
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/30" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/30" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/30" />
            </div>
            <span className="text-zinc-400 font-mono text-xs pr-2 border-r border-zinc-800">
              {selectedFile.path}
            </span>
            <span className="text-zinc-500 font-mono text-[10px] hidden sm:inline">
              Mode: {selectedFile.language.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2.5 py-1.5 rounded font-mono text-xs border border-zinc-700/50 transition"
              title="Copy code to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              onClick={() => handleDownload(selectedFile)}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded border border-zinc-700/50 transition text-xs"
              title="Download file natively"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Code Content Box */}
        <div className="flex-1 overflow-auto max-h-[600px] p-4 bg-zinc-950 font-mono text-xs leading-relaxed text-zinc-300">
          <pre className="whitespace-pre overflow-x-auto selection:bg-emerald-500/20 selection:text-emerald-300">
            <code>{selectedFile.code}</code>
          </pre>
        </div>

        {/* Editor Footer Status Bar */}
        <div className="bg-zinc-900 border-t border-zinc-800 px-4 py-2 flex items-center justify-between font-mono text-[10px] text-zinc-500">
          <div className="flex space-x-4">
            <span>UTF-8</span>
            <span>Tab Size: 4 Spaces</span>
            <span>Lines: {selectedFile.code.split('\n').length}</span>
          </div>
          <span className="text-emerald-500/80">● Ready to execute in Python interpreter</span>
        </div>
      </div>
    </div>
  );
}
