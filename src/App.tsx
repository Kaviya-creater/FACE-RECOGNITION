import React, { useState } from 'react';
import { 
  Award, 
  Code2, 
  FileText, 
  Presentation, 
  ShieldCheck, 
  GraduationCap, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle, 
  Target, 
  ExternalLink,
  BookOpen,
  Info
} from 'lucide-react';
import LiveSimulator from './components/LiveSimulator';
import FileViewer from './components/FileViewer';
import ReportViewer from './components/ReportViewer';
import SlideViewer from './components/SlideViewer';

interface VivaQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const vivaExamQuestions: VivaQuestion[] = [
  {
    question: "What is the primary architectural difference between Eigenfaces and LBPH?",
    options: [
      "Eigenfaces is deep-learning, whereas LBPH is purely traditional matrix math.",
      "Eigenfaces evaluates global covariance (PCA) making it light-sensitive; LBPH maps localized binary texture histograms (illumination-invariant).",
      "Eigenfaces operates on colored images, while LBPH only accepts colored matrices with transparency.",
      "Eigenfaces uses local binary maps while LBPH computes the entire statistical pixel arrays as one feature."
    ],
    correctIndex: 1,
    explanation: "Eigenfaces uses Principal Component Analysis (PCA) to extract global structures which change easily under shadows. LBPH compiles local spatial histograms ($8 \\times 8$ cells) making it highly robust to illumination changes."
  },
  {
    question: "Why must we install 'opencv-contrib-python' instead of the standard 'opencv-python'?",
    options: [
      "Because standard OpenCV lacks support for webcams completely.",
      "Standard OpenCV cannot convert frames to Grayscale format.",
      "The face identification module sub-packages (specifically 'cv2.face') reside in the Contrib package repos.",
      "Because Python 3 requires contrib modules to bind native XML files."
    ],
    correctIndex: 2,
    explanation: "The official face recognition module API (like `cv2.face.LBPHFaceRecognizer_create`) is an extended community feature packaged within the 'opencv-contrib-python' distribution framework."
  },
  {
    question: "In the LBP operator calculation step, how is a central pixel's value transformed?",
    options: [
      "By averaging all neighbor pixel intensities and dividing by key constants.",
      "Comparing center light value as thresholds to its 8-neighbors, mapping binary inequality strings (greater/equal=1, lesser=0), and compiling weighted decimals.",
      "By multiplying center indices by the Haar-Cascade scale factors directly.",
      "Subtracting the surrounding background average and rendering individual pixels."
    ],
    correctIndex: 1,
    explanation: "The central pixel acts as a threshold. Neighbors $\\ge$ center become 1, others become 0. Concatenative reading clockwise forms an 8-bit binary string, yielding a decimal value (0 to 255) representing texture."
  },
  {
    question: "What is the role of the Chi-Square distance metric in the prediction phase?",
    options: [
      "It filters high frequencies and eliminates lighting noise from the primary frame.",
      "It crops rectangular face boxes on CPU vectors.",
      "It calculates spatial similarity by comparing the input face's spatial texture histogram against the database models.",
      "It scales facial boundaries to standard dimensions (100x100px) dynamically."
    ],
    correctIndex: 2,
    explanation: "Predictive classification correlates face matrices by measuring Chi-Square distances between the input LBPH histogram and database templates. The minimum distance maps the best candidate match."
  },
  {
    question: "How does the system handle and reject unrecognized or unregistered faces?",
    options: [
      "By shutting down camera sensors immediately upon detection.",
      "Matching candidate metrics against a threshold: if the minimum Chi-Square metric exceeds the threshold limit, it is classified as 'Unknown'.",
      "By utilizing a secondary deep-learning CNN script running in parallel.",
      "It scales image resolution down to 1x1 pixels to refuse recognition."
    ],
    correctIndex: 1,
    explanation: "Setting a calibrated confidence threshold allows the recognizer to gracefully reject noise. If the Chi-Square metric is higher than the threshold, the match is designated 'Unknown' to prevent false identification."
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'code' | 'report' | 'slides'>('simulator');
  
  // Viva AI Prep State
  const [vivaActive, setVivaActive] = useState<boolean>(false);
  const [vivaIndex, setVivaIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [vivaScore, setVivaScore] = useState<number>(0);
  const [showAnswerFeedback, setShowAnswerFeedback] = useState<boolean>(false);
  const [vivaFinished, setVivaFinished] = useState<boolean>(false);

  // Handle student viva option submit
  const handleOptionSelect = (optionIdx: number) => {
    if (showAnswerFeedback) return;
    setSelectedOption(optionIdx);
  };

  const handleNextVivaQuestion = () => {
    // Score update
    if (selectedOption === vivaExamQuestions[vivaIndex].correctIndex) {
      setVivaScore((prev) => prev + 1);
    }
    
    setShowAnswerFeedback(true);
  };

  const advanceViva = () => {
    setSelectedOption(null);
    setShowAnswerFeedback(false);
    
    if (vivaIndex < vivaExamQuestions.length - 1) {
      setVivaIndex((prev) => prev + 1);
    } else {
      setVivaFinished(true);
    }
  };

  const restartVivaLoop = () => {
    setVivaIndex(0);
    setSelectedOption(null);
    setVivaScore(0);
    setShowAnswerFeedback(false);
    setVivaFinished(false);
    setVivaActive(true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-emerald-500/20 selection:text-emerald-300">
      
      {/* HEADER: STUDENT PROJECT BAR */}
      <header className="border-b border-zinc-900 bg-zinc-950 px-6 py-4 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Identity Branding requested */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-zinc-950 font-bold shadow-lg shadow-emerald-500/10">
              <GraduationCap className="w-5 h-5 text-zinc-950" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <h1 className="text-sm font-bold font-display text-white tracking-tight sm:text-base leading-none">
                  OpenCV Face Recognition System
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[9px] font-semibold leading-none uppercase">
                  B.Tech AIML Mini-Project
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-sans mt-1">
                Candidate: <strong className="text-zinc-200">Kaviya N</strong> (B.Tech AI & Machine Learning) • Supervised Review Suite
              </p>
            </div>
          </div>

          {/* Core Tab Navigation Selectors */}
          <div className="flex items-center space-x-1.5 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-mono text-[11px] font-medium transition cursor-pointer ${
                activeTab === 'simulator' 
                  ? 'bg-zinc-800 text-emerald-400 shadow' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Interactive</span><span>Sandbox</span>
            </button>

            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-mono text-[11px] font-medium transition cursor-pointer ${
                activeTab === 'code' 
                  ? 'bg-zinc-800 text-emerald-400 shadow' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Source</span><span>Scripts</span>
            </button>

            <button
              onClick={() => setActiveTab('report')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-mono text-[11px] font-medium transition cursor-pointer ${
                activeTab === 'report' 
                  ? 'bg-zinc-800 text-emerald-400 shadow' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Technical</span><span>Report</span>
            </button>

            <button
              onClick={() => setActiveTab('slides')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-mono text-[11px] font-medium transition cursor-pointer ${
                activeTab === 'slides' 
                  ? 'bg-zinc-800 text-emerald-400 shadow' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Viva</span><span>Slides</span>
            </button>
          </div>

        </div>
      </header>

      {/* BODY PLATFORM CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* LEFT COLUMN/TAB AREA: VIEWPORT */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Active viewport routing element */}
          {activeTab === 'simulator' && <LiveSimulator />}
          {activeTab === 'code' && <FileViewer />}
          {activeTab === 'report' && <ReportViewer />}
          {activeTab === 'slides' && <SlideViewer />}

        </div>

        {/* RIGHT COLUMN: RIGOROUS SCHOLASTIC STATUS / VIVA EXAMINATION ASSISTANT */}
        <div className="col-span-1 space-y-6">
          
          {/* Student mini project completion progress */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center space-x-2 border-b border-zinc-900 pb-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                Project Deliverables
              </h3>
            </div>

            <p className="text-[10px] text-zinc-500 font-sans leading-relaxed">
              Required artifacts mapped for review by the External Viva Commission.
            </p>

            <div className="space-y-2 pt-1 font-mono text-xs">
              <div className="flex items-center justify-between p-2 rounded bg-zinc-900/50 border border-zinc-900">
                <span className="text-zinc-400">dataset/ structure</span>
                <span className="text-emerald-400 flex items-center space-x-1 font-bold">
                  <CheckCircle className="w-3.5 h-3.5 mr-1" /> Ready
                </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-zinc-900/50 border border-zinc-900">
                  <span className="text-zinc-400">Model XML (YAML)</span>
                <span className="text-emerald-400 flex items-center space-x-1 font-bold">
                  <CheckCircle className="w-3.5 h-3.5 mr-1" /> Active
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-zinc-900/50 border border-zinc-900">
                <span className="text-zinc-400">Python OOP modules</span>
                <span className="text-emerald-400 flex items-center space-x-1 font-bold">
                  <CheckCircle className="w-3.5 h-3.5 mr-1" /> Clean
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-zinc-900/50 border border-zinc-900">
                <span className="text-zinc-400">Project Thesis Doc</span>
                <span className="text-emerald-400 flex items-center space-x-1 font-bold">
                  <CheckCircle className="w-3.5 h-3.5 mr-1" /> Complete
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-zinc-900/50 border border-zinc-900">
                <span className="text-zinc-400">Slides Deck Outline</span>
                <span className="text-emerald-400 flex items-center space-x-1 font-bold">
                  <CheckCircle className="w-3.5 h-3.5 mr-1" /> 12 Slides
                </span>
              </div>
            </div>
          </div>

          {/* INTERACTIVE REVIEWER VIVA prep simulator */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                  Viva AI Examiner
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-mono font-bold uppercase tracking-wider">
                Defend Project
              </span>
            </div>

            {!vivaActive ? (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                  Simulate standard oral exams conducted by university evaluation commissions. Test your understanding of OpenCV, LBPH parameters, and Haar Cascades!
                </p>
                <button
                  onClick={restartVivaLoop}
                  className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono rounded-lg transition flex items-center justify-center space-x-2"
                >
                  <span>Start Mock Viva Exam</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : vivaFinished ? (
              <div className="text-center py-4 space-y-4">
                <p className="text-sm font-semibold text-zinc-200">Viva Exam Completed!</p>
                
                <div className="w-20 h-20 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/5">
                  <span className="font-mono text-2xl font-bold text-emerald-400">
                    {Math.round((vivaScore / vivaExamQuestions.length) * 100)}%
                  </span>
                </div>

                <div className="text-xs text-zinc-400 max-w-xs mx-auto space-y-1">
                  <p>Correct queries: <strong>{vivaScore} of {vivaExamQuestions.length}</strong></p>
                  <p className="italic">
                    {vivaScore === vivaExamQuestions.length 
                      ? "Outstanding AIML proficiency! Ready for perfect grades." 
                      : "Good performance! Review technical models before the viva."}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={restartVivaLoop}
                    className="flex-1 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-[10px] rounded-lg transition"
                  >
                    Test Again
                  </button>
                  <button
                    onClick={() => setVivaActive(false)}
                    className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono text-[10px] items-center font-bold rounded-lg transition"
                  >
                    Close Exam
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Score and count header */}
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                  <span>Question {vivaIndex + 1} of {vivaExamQuestions.length}</span>
                  <span>Score: {vivaScore}</span>
                </div>

                {/* Progress dot indicators */}
                <div className="flex space-x-1">
                  {vivaExamQuestions.map((_, qIdx) => (
                    <div 
                      key={qIdx} 
                      className={`flex-1 h-1 rounded-full transition-colors ${
                        vivaIndex === qIdx 
                          ? 'bg-emerald-400' 
                          : qIdx < vivaIndex 
                            ? 'bg-zinc-700' 
                            : 'bg-zinc-900'
                      }`} 
                    />
                  ))}
                </div>

                {/* Question title */}
                <p className="text-xs font-semibold text-zinc-200 leading-normal">
                  {vivaExamQuestions[vivaIndex].question}
                </p>

                {/* Options answers */}
                <div className="space-y-2">
                  {vivaExamQuestions[vivaIndex].options.map((option, oIdx) => {
                    const isSelected = selectedOption === oIdx;
                    const isCorrect = oIdx === vivaExamQuestions[vivaIndex].correctIndex;
                    
                    let btnStyle = "bg-zinc-950 border-zinc-900 text-zinc-400 hover:bg-zinc-900 hover:border-zinc-800";
                    if (isSelected) {
                      btnStyle = "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-medium";
                    }
                    if (showAnswerFeedback) {
                      if (isCorrect) {
                        btnStyle = "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-medium";
                      } else if (isSelected) {
                        btnStyle = "bg-red-500/10 border-red-500 text-red-400 font-medium";
                      } else {
                        btnStyle = "bg-zinc-950 border-zinc-900 opacity-40 text-zinc-500";
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        onClick={() => handleOptionSelect(oIdx)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs font-sans transition-all leading-snug cursor-pointer ${btnStyle}`}
                        disabled={showAnswerFeedback}
                      >
                        <div className="flex items-start space-x-2">
                          <span className="font-mono text-[10px] font-bold uppercase select-none mt-0.5">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          <span className="flex-1">{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation notes */}
                {showAnswerFeedback && (
                  <div className="bg-zinc-900/50 border border-zinc-800 p-2.5 rounded-lg space-y-1">
                    <span className="text-[9px] uppercase font-bold text-emerald-400 font-mono tracking-widest block">
                      Commission feedback:
                    </span>
                    <p className="text-[10px] text-zinc-400 leading-relaxed italic">
                      {vivaExamQuestions[vivaIndex].explanation}
                    </p>
                  </div>
                )}

                {/* Confirm/Next buttons */}
                <div className="flex justify-end gap-2 text-xs font-mono pt-1">
                  {!showAnswerFeedback ? (
                    <button
                      onClick={handleNextVivaQuestion}
                      disabled={selectedOption === null}
                      className="py-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg transition disabled:opacity-40 select-none"
                    >
                      Verify Answer
                    </button>
                  ) : (
                    <button
                      onClick={advanceViva}
                      className="py-2 px-4 bg-zinc-800 hover:bg-zinc-700 hover:text-white text-zinc-300 rounded-lg transition select-none"
                    >
                      {vivaIndex === vivaExamQuestions.length - 1 ? "Check Scores" : "Next Question"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

      </main>

      {/* FOOTER: UNIVERSITY REQUISITION CREDIT */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-6 px-6 mt-12 text-center text-xs text-zinc-500 font-sans">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 text-left">
            <p className="text-zinc-400 font-medium">B.Tech Artificial Intelligence & Machine Learning (AIML)</p>
            <p className="text-[11px] text-zinc-600">Developed for University Evaluation and Final-Year Mini-Project Viva Submission</p>
          </div>
          <div className="flex items-center space-x-3 text-zinc-600 justify-start">
            <span>Author Index: Kaviya N</span>
            <span>|</span>
            <span>External Review Panel © 2026</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
