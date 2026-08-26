import React, { useState } from 'react';
import { BookOpen, Map, Clock, ArrowRight, Award, Share2 } from 'lucide-react';
import { academicReport, ReportSection } from '../report_content';

export default function ReportViewer() {
  const [activeSectionId, setActiveSectionId] = useState<string>('info');

  const currentSection = academicReport.find(s => s.id === activeSectionId) || academicReport[0];

  const handleCopySection = () => {
    navigator.clipboard.writeText(currentSection.content);
    alert(`Chapter "${currentSection.title}" copied to clipboard in Markdown layout!`);
  };

  const handleCopyFullReport = () => {
    const fullText = academicReport.map(s => `## ${s.title}\n\n${s.content}`).join('\n\n---\n\n');
    navigator.clipboard.writeText(fullText);
    alert('The entire 10-chapter dissertation report is copied to your clipboard!');
  };

  // Helper to quickly format basic markdown inside the text block safely
  const formatMarkdown = (text: string) => {
    return text.split('\n').map((line, index) => {
      // Headers
      if (line.startsWith('#### ')) {
        return <h4 key={index} className="text-zinc-200 font-semibold text-base mt-5 mb-2.5 flex items-center border-l-2 border-emerald-500 pl-2">{line.replace('#### ', '')}</h4>;
      }
      if (line.startsWith('##### ')) {
        return <h5 key={index} className="text-zinc-300 font-semibold text-sm mt-4 mb-2 italic pl-1">{line.replace('##### ', '')}</h5>;
      }
      if (line.startsWith('### ')) {
        return <h3 key={index} className="text-zinc-100 font-bold text-lg mt-6 mb-3 border-b border-zinc-800 pb-1.5">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('**TITLE:**')) {
        return (
          <div key={index} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl my-4 space-y-1.5 text-zinc-300">
            {text.split('\n').filter(l => l.includes(':**') || l.startsWith('*')).map((metaLine, idx2) => {
              if (metaLine.startsWith('*')) {
                return <p key={idx2} className="text-xs text-zinc-500 italic mt-2">{metaLine.replace(/\*/g, '')}</p>;
              }
              const [key, val] = metaLine.split(':** ');
              return (
                <div key={idx2} className="flex flex-col sm:flex-row sm:items-baseline font-mono text-xs">
                  <span className="text-zinc-500 font-semibold uppercase tracking-wider w-36 flex-shrink-0">{key.replace(/\*\*/g, '')}:</span>
                  <span className="text-zinc-300">{val}</span>
                </div>
              );
            })}
          </div>
        );
      }
      // Skip lines rendered in custom Title Block above
      if (line.startsWith('**TITLE:**') || line.startsWith('**COURSE:**') || line.startsWith('**SUBMITTED BY:**') || line.startsWith('**SUPERVISOR:**') || line.startsWith('**INSTITUTION:**') || line.startsWith('**DOCUMENT TYPE:**') || line.startsWith('**DEVELOPMENT DATE:**') || (activeSectionId === 'info' && line.startsWith('*Submitted'))) {
        return null;
      }

      // Tables
      if (line.startsWith('|')) {
        // Skip separator line
        if (line.includes(':---')) return null;
        const cols = line.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
        const isHeader = index === 2 || index === 3; // First Row after heading is table headers usually
        
        return (
          <div key={index} className="overflow-x-auto my-2">
            <table className="min-w-full text-xs font-sans divide-y divide-zinc-800 border-collapse">
              <thead>
                <tr className="bg-zinc-900/50">
                  {cols.map((col, colIdx) => (
                    <th key={colIdx} className="px-3 py-2 text-left text-zinc-400 font-mono font-semibold uppercase tracking-wider border border-zinc-800">
                      {col.replace(/\*\*/g, '')}
                    </th>
                  ))}
                </tr>
              </thead>
            </table>
          </div>
        );
      }

      // Bullet lists
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const itemText = line.substring(2);
        const boldSplit = itemText.split('**');
        let renderedText: React.ReactNode = itemText;
        if (boldSplit.length >= 3) {
          renderedText = (
            <span>
              <strong className="text-zinc-200">{boldSplit[1]}</strong>
              {boldSplit.slice(2).join('')}
            </span>
          );
        }
        return (
          <ul key={index} className="list-disc list-inside space-y-1.5 pl-4 text-zinc-300 text-sm my-1">
            <li className="leading-relaxed">{renderedText}</li>
          </ul>
        );
      }

      // Number lists
      if (/^\d+\.\s/.test(line)) {
        return (
          <ol key={index} className="list-decimal list-inside space-y-1.5 pl-4 text-zinc-300 text-sm my-1 leading-relaxed">
            <li>{line.replace(/^\d+\.\s/, '')}</li>
          </ol>
        );
      }

      // Math block equations
      if (line.startsWith('$$') && line.endsWith('$$')) {
        const eqText = line.replace(/\$\$/g, '');
        return (
          <div key={index} className="my-5 py-4 px-6 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-center text-center font-mono text-sm text-emerald-400 overflow-x-auto">
            <span className="select-all block tracking-widest">{eqText}</span>
          </div>
        );
      }

      // Code snippets/Diagram blocks
      if (line.startsWith('```')) {
        return null; // Handle code blocks with multiline filters or raw pre tags
      }

      // Render bold lines or paragraphs
      if (line.trim() !== '') {
        const parts = line.split('**');
        if (parts.length > 2) {
          return (
            <p key={index} className="text-sm leading-relaxed text-zinc-300 my-3">
              {parts.map((p, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-zinc-100 font-semibold">{p}</strong> : p)}
            </p>
          );
        }
        return <p key={index} className="text-sm leading-relaxed text-zinc-300 my-3">{line}</p>;
      }

      return <div key={index} className="h-2" />;
    });
  };

  return (
    <div id="report-viewer-root" className="grid grid-cols-1 md:grid-cols-4 gap-6 h-full min-h-[500px]">
      {/* Table of Contents Sidebar */}
      <div className="md:col-span-1 bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-zinc-800">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <h3 className="font-mono text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              Table of Contents
            </h3>
          </div>

          <nav className="space-y-1 max-h-[450px] overflow-y-auto pr-1">
            {academicReport.map((sec) => (
              <button
                key={sec.id}
                onClick={() => setActiveSectionId(sec.id)}
                className={`w-full flex flex-col text-left px-3 py-2 rounded-lg transition ${
                  activeSectionId === sec.id
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  {sec.category}
                </span>
                <span className="text-xs font-semibold mt-0.5 truncate">
                  {sec.title}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Global Export Options */}
        <div className="pt-4 border-t border-zinc-800 mt-6 space-y-2">
          <button
            onClick={handleCopySection}
            className="w-full flex items-center justify-center space-x-2 bg-zinc-800 hover:bg-zinc-700 hover:text-white text-zinc-300 font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer border border-zinc-700/50"
          >
            <span>Copy Section MD</span>
          </button>
          
          <button
            onClick={handleCopyFullReport}
            className="w-full flex items-center justify-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Copy Entire Dissertation</span>
          </button>
        </div>
      </div>

      {/* Main Document Plate */}
      <div className="md:col-span-3 bg-zinc-950 border border-zinc-800 rounded-xl p-6 shadow-2xl relative flex flex-col justify-between max-h-[650px] overflow-y-auto prose prose-invert">
        {/* Document Frame Header info */}
        <div>
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-5 text-[11px] text-zinc-500 font-mono">
            <div className="flex items-center space-x-2">
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              <span className="uppercase font-semibold tracking-wider text-zinc-400">Scholarly Submission</span>
            </div>
            <span>B.Tech Thesis Ref: FR-LBPH-AIML-039</span>
          </div>

          {/* Section Dynamic Heading */}
          <div className="mb-6">
            <span className="px-2.5 py-0.5 rounded bg-zinc-900 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] uppercase font-semibold">
              {currentSection.category}
            </span>
            <h2 className="text-2xl font-bold font-sans text-white mt-2 leading-none">
              {currentSection.title}
            </h2>
          </div>

          {/* Render Markdown Content with equation & table styles */}
          <div className="space-y-4 text-zinc-300 font-sans selection:bg-emerald-500/20">
            {formatMarkdown(currentSection.content)}
          </div>
        </div>

        {/* Paginated Footer Controls */}
        <div className="mt-8 pt-4 border-t border-zinc-900 flex items-center justify-between text-xs text-zinc-500">
          <span>Author of Record: Kaviya N</span>
          <div className="flex space-x-2 font-mono">
            {academicReport.indexOf(currentSection) > 0 && (
              <button
                onClick={() => setActiveSectionId(academicReport[academicReport.indexOf(currentSection) - 1].id)}
                className="hover:text-emerald-400 transition"
              >
                &larr; Prev
              </button>
            )}
            <span>|</span>
            {academicReport.indexOf(currentSection) < academicReport.length - 1 && (
              <button
                onClick={() => setActiveSectionId(academicReport[academicReport.indexOf(currentSection) + 1].id)}
                className="hover:text-emerald-400 transition flex items-center space-x-1"
              >
                <span>Next</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
