import React, { useState } from 'react';
import { Presentation, ChevronLeft, ChevronRight, Copy, Check, Tv, Play, Pause } from 'lucide-react';
import { pptSlides, PPTSlide } from '../ppt_content';

export default function SlideViewer() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [autoplay, setAutoplay] = useState<boolean>(false);
  const [timerId, setTimerId] = useState<NodeJS.Timeout | null>(null);

  const currentSlide = pptSlides[currentSlideIndex];

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % pptSlides.length);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + pptSlides.length) % pptSlides.length);
  };

  const handleCopySlideText = () => {
    const text = `Slide ${currentSlide.slideNumber}: ${currentSlide.title}\nSubtitle: ${currentSlide.sub}\n\nBullet Points:\n${currentSlide.bullets.map(b => `- ${b}`).join('\n')}\n\nPresenter Notes:\n${currentSlide.notes || ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyFullOutline = () => {
    const fullText = pptSlides.map(s => `== SLIDE ${s.slideNumber}: ${s.title} ==\nSubtitle: ${s.sub}\n\nBullets:\n${s.bullets.map(b => `  * ${b}`).join('\n')}\n\nPresenter Notes:\n  ${s.notes || ''}`).join('\n\n\n');
    navigator.clipboard.writeText(fullText);
    alert("Complete 12-slide presentation deck text exported to clipboard! Ready to paste into MS PowerPoint or Google Slides.");
  };

  const toggleAutoplay = () => {
    if (autoplay) {
      if (timerId) {
        clearInterval(timerId);
        setTimerId(null);
      }
      setAutoplay(false);
    } else {
      const interval = setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % pptSlides.length);
      }, 5000);
      setTimerId(interval);
      setAutoplay(true);
    }
  };

  return (
    <div id="slide-viewer-root" className="grid grid-cols-1 xl:grid-cols-4 gap-6 h-full min-h-[500px]">
      {/* Slide Navigation List */}
      <div className="xl:col-span-1 bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between max-h-[600px]">
        <div>
          <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-zinc-800">
            <Presentation className="w-4 h-4 text-emerald-400" />
            <h3 className="font-mono text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              Slide Outline (12)
            </h3>
          </div>

          <div className="space-y-1 overflow-y-auto max-h-[400px] pr-1">
            {pptSlides.map((slide, idx) => (
              <button
                key={slide.slideNumber}
                onClick={() => {
                  setCurrentSlideIndex(idx);
                  if (autoplay && timerId) {
                    clearInterval(timerId);
                    setTimerId(null);
                    setAutoplay(false);
                  }
                }}
                className={`w-full flex items-center space-x-3 text-left px-3 py-2 rounded-lg transition ${
                  currentSlideIndex === idx
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                    : 'text-zinc-500 hover:bg-zinc-800/40 hover:text-zinc-300 border border-transparent'
                }`}
              >
                <span className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded ${
                  currentSlideIndex === idx ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-500'
                }`}>
                  {slide.slideNumber}
                </span>
                <span className="text-xs font-semibold truncate leading-tight">
                  {slide.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Export buttons */}
        <div className="pt-4 border-t border-zinc-800 mt-6">
          <button
            onClick={handleCopyFullOutline}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer shadow-lg"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Full Slide Deck</span>
          </button>
        </div>
      </div>

      {/* Main Slide Presentation Sheet */}
      <div className="xl:col-span-3 flex flex-col justify-between bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
        {/* Slide Canvas wrapper */}
        <div className="flex-1 p-6 md:p-8 flex flex-col justify-between bg-zinc-950 min-h-[350px] relative">
          
          {/* Aesthetic Academic Watermark overlay */}
          <div className="absolute top-4 right-6 text-[9px] font-mono text-zinc-700 uppercase tracking-widest hidden sm:block">
            B.Tech AIML Mini-Project • Viva Deck
          </div>

          <div>
            {/* Header branding */}
            <div className="flex items-center space-x-2 text-xs font-mono text-zinc-500 mb-6">
              <Tv className="w-4 h-4 text-emerald-500/70" />
              <span>SLIDE {currentSlide.slideNumber} OF {pptSlides.length}</span>
            </div>

            {/* Slide Heading & Sub */}
            <div className="space-y-2 mb-8">
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight leading-snug">
                {currentSlide.title}
              </h2>
              <p className="text-xs md:text-sm font-mono text-emerald-400/90 italic font-medium leading-none">
                {currentSlide.sub}
              </p>
            </div>

            {/* Slide Body Bullets */}
            <ul className="space-y-3.5 pl-5 list-disc list-inside">
              {currentSlide.bullets.map((bullet, bidx) => (
                <li key={bidx} className="text-sm md:text-base leading-relaxed text-zinc-300 font-sans tracking-wide">
                  {bullet}
                </li>
              ))}
            </ul>
          </div>

          {/* Slide Footer */}
          <div className="flex items-center justify-between mt-10 pt-4 border-t border-zinc-900/80 text-[10px] text-zinc-600 font-mono">
            <span>Presenter: Kaviya N • Dept of AIML</span>
            <span>External Examination Panel © 2026</span>
          </div>
        </div>

        {/* Slide Presenter Controls Panel */}
        <div className="bg-zinc-900 border-t border-zinc-800 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Notes display */}
          <div className="flex-1 bg-zinc-950 border border-zinc-805 rounded-lg p-3">
            <span className="text-[10px] uppercase font-bold text-emerald-500 font-mono tracking-widest block mb-1">
              Presenter Notes & Viva Tips:
            </span>
            <p className="text-xs text-zinc-400 italic leading-relaxed">
              {currentSlide.notes || "No presenter notes set for this topic index."}
            </p>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-center space-x-3.5">
            <button
              onClick={toggleAutoplay}
              className={`p-2 rounded-lg transition text-xs flex items-center space-x-1 border ${
                autoplay 
                  ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' 
                  : 'bg-zinc-800 border-zinc-700/50 text-zinc-400 hover:text-zinc-200'
              }`}
              title="Toggle Slide Presentation Mode"
            >
              {autoplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="font-mono text-[10px] tracking-wide uppercase">{autoplay ? "Playing" : "Autoplay"}</span>
            </button>

            <button
              onClick={handleCopySlideText}
              className="p-2 bg-zinc-800 border border-zinc-700/50 hover:bg-zinc-700 text-zinc-300 rounded-lg transition"
              title="Copy slide points to clipboard"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-zinc-400" />}
            </button>

            <div className="flex items-center space-x-1.5 bg-zinc-950 border border-zinc-800 rounded-lg p-1">
              <button
                onClick={handlePrev}
                className="p-1.5 hover:bg-zinc-800 hover:text-white text-zinc-400 rounded transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs px-2 text-zinc-400 min-w-[50px] text-center select-none font-bold">
                {currentSlide.slideNumber} / {pptSlides.length}
              </span>
              <button
                onClick={handleNext}
                className="p-1.5 hover:bg-zinc-800 hover:text-white text-zinc-400 rounded transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
