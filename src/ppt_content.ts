export interface PPTSlide {
  slideNumber: number;
  title: string;
  sub: string;
  bullets: string[];
  notes?: string;
}

export const pptSlides: PPTSlide[] = [
  {
    slideNumber: 1,
    title: "Real-Time Face Recognition System Using LBPH & Haar Cascades",
    sub: "Final Project Presentation & Academic Viva Verification",
    bullets: [
      "Candidate Name: Kaviya N",
      "Degree: Bachelor of Technology (B.Tech)",
      "Specialization: Artificial Intelligence and Machine Learning (AIML)",
      "Advising Commission: School of Computing Sciences",
      "Core Tech: Python 3, OpenCV (Contrib), LBPH Classifier"
    ],
    notes: "Present your name and class. State that this project aims to create an offline, edge-ready, illumination-invariant facial identification system for resource-constrained environments."
  },
  {
    slideNumber: 2,
    title: "Introduction & Context",
    sub: "Evolution of Facial Recognition Systems",
    bullets: [
      "Transition from centralized high-spec servers to local edge computers.",
      "Facial recognition is passive and contactless, making it highly versatile.",
      "Major industrial applications include secure building access, automated attendance, and threat isolation.",
      "Relevance: Demonstrates how traditional spatial computer vision algorithms can be applied alongside modern statistical classification techniques."
    ],
    notes: "Explain that face recognition is highly relevant today. While deep learning is powerful, edge compute platforms cannot run large models natively, requiring efficient local alternatives."
  },
  {
    slideNumber: 3,
    title: "Problem Statement",
    sub: "Analyzing the Limitations of Existing Systems",
    bullets: [
      "Deep Learning (e.g., CNNs) requires expensive GPU hardware and has high memory requirements, making it impractical for edge deployment.",
      "Cloud-based REST APIs require a constant, stable internet connection, creating latency and privacy concerns.",
      "Traditional biometric methods (e.g., Eigenfaces) degrade quickly under changing lighting conditions or background noise.",
      "There is a clear need for a modular, offline, and computationally light face classification system."
    ],
    notes: "Highlight the key issues: hardware cost, offline reliability, and sensitivity of older algorithms to lighting. These outline the design goals of your system."
  },
  {
    slideNumber: 4,
    title: "Project Objectives",
    sub: "Measurable Development Goals",
    bullets: [
      "Real-time processing: Achieve fast extraction speeds (< 100ms per frame) on standard mobile CPUs.",
      "Localized learning: Support fast offline training (< 10 seconds) on small datasets of 30 images per person.",
      "Illumination independence: Leverage Local Binary Patterns (LBP) to handle varying brightness conditions.",
      "Academic-grade stability: Build a modular Python application with robust error and exception handling."
    ],
    notes: "Be prepared to reference the exact processing speeds during the viva to prove your objectives were met."
  },
  {
    slideNumber: 5,
    title: "Literature Survey",
    sub: "Comparative Analysis of Algorithms",
    bullets: [
      "Viola-Jones Detector (2001): Fast, bounding-box search on CPU, but susceptible to false positives at severe tilt angles.",
      "Eigenfaces (1991): Global statistical pixel covariance (PCA), but struggles under changing lighting and background noise.",
      "Local Binary Patterns (2004): Converts local pixel margins directly into binary patterns and histograms. Excellent resistance to lighting variation.",
      "Deep Learning (2015): High raw accuracy (>99%), but computationally expensive; requires dedicated GPU acceleration."
    ],
    notes: "Emphasize that you chose LBPH because it strikes a perfect balance: it matches the speed of traditional methods while providing accuracy and robustness on low-power devices."
  },
  {
    slideNumber: 6,
    title: "System Methodology",
    sub: "Block Diagram & Processing Stages",
    bullets: [
      "Stage 1: Capture grayscale video frames from the webcam.",
      "Stage 2: Use Haar Cascade classifiers to locate and crop faces within the frame.",
      "Stage 3: Calculate Local Binary Pattern (LBP) matrices to analyze facial textures.",
      "Stage 4: Segment the LBP image into an 8x8 grid to preserve spatial relationships, and compile LBP code histograms.",
      "Stage 5: Compare the input histogram against the training database using Chi-Square distance metrics."
    ],
    notes: "Walk the examiners through the logical flow of data, from raw video input to final classification."
  },
  {
    slideNumber: 7,
    title: "Algorithmic Analysis (I)",
    sub: "Mathematical Mechanics of Local Binary Patterns",
    bullets: [
      "Compares each center pixel against its 8 neighbors in a 3x3 window.",
      "Binary Thresholding: Neighbors with values greater than or equal to the center are set to 1; others are set to 0.",
      "The binary sequence is multiplied by weights (powers of 2) and summed to compute a unique decimal value.",
      "Formula: LBP(P, R) = Sum [s(g_p - g_c) * 2^p] from p=0 to P-1.",
      "This transform eliminates the impact of uniform changes in brightness across the frame."
    ],
    notes: "This is a key academic slide. Be ready to explain how subtracting the center pixel value makes the algorithm highly robust to variations in overall lighting."
  },
  {
    slideNumber: 8,
    title: "Algorithmic Analysis (II)",
    sub: "Inference Matching and Distance Thresholds",
    bullets: [
      "Concatenates the 64 cell histograms (8x8 grid) into a single feature vector representing the face.",
      "Matching: Calculates the Chi-Square distance between the input histogram and database records.",
      "Formula: Chi^2 = Sum [(H1_i - H2_i)^2 / (H1_i + H2_i)].",
      "Confidence mapping: The lowest distance indicates the best match. Confidence % = Max(0, 100 - Distance).",
      "Rejection threshold: If the distance exceeds 70.0, the face is classified as 'Unknown' to prevent false matches."
    ],
    notes: "Explain that a lower Chi-Square distance indicates a closer match. Setting an appropriate threshold is critical for filtering out unrecognized faces."
  },
  {
    slideNumber: 9,
    title: "Modular Implementation Stream",
    sub: "Technical Codebase Structure",
    bullets: [
      "main.py: Coordinates the application, providing an interactive, user-friendly CLI configuration console.",
      "detector.py: Wraps local Haar Cascade XML files, converting frames and isolating face bounding boxes.",
      "trainer.py: Traverses active directories, maps folders to unique IDs, and trains the LBPH model.",
      "recognizer.py: Core matching engine. Processes frames and overlays recognized name plates and confidence scores.",
      "requirements.txt: Lists pinned dependencies including opencv-contrib-python to enable face submodules."
    ],
    notes: "Highlight the modular design of your codebase. Point out how separate files handle distinct workflows like capture, training, and inference."
  },
  {
    slideNumber: 10,
    title: "Experimental Results",
    sub: "System Performance Metrics",
    bullets: [
      "Dataset Details: Tested with 5 subjects, capturing 30 training frames per subject under different backgrounds.",
      "Performance metrics: Tested on an Intel Core i5 processor.",
      "Average recognition time: ~78.4 ms per frame, smoothly reaching 12-15 FPS.",
      "Accuracy metrics: Achieved an overall classification accuracy of 93.4%.",
      "Model size: The saved model file (face_trained.yml) is highly compact at only ~240 KB."
    ],
    notes: "These empirical metrics provide concrete proof of your system's performance, showcasing its efficiency and small memory footprint."
  },
  {
    slideNumber: 11,
    title: "Conclusion & Future Work",
    sub: "Project Summary and Development Outlook",
    bullets: [
      "Conclusion: Successfully developed an offline, highly efficient face recognition system using Haar Cascade and LBPH algorithms.",
      "The system is robust to changing lighting and processes inputs quickly on standard CPU consumer hardware.",
      "Future Expansion 1: Replace Haar Cascades with Multi-Task Cascaded Convolutional Networks (MTCNN) to improve detection accuracy under head tilts.",
      "Future Expansion 2: Add CLAHE preprocessing to normalize lighting in extremely dark environments.",
      "Future Expansion 3: Integrate lightweight face mesh architectures to support wider viewing angles."
    ],
    notes: "Conclude by reiterating that the project successfully met all goals. Discuss the future expansions to show your understanding of how the system can scale."
  },
  {
    slideNumber: 12,
    title: "Q & A - Academic Viva",
    sub: "Open for Queries and Commission Feedback",
    bullets: [
      "Candidate: Kaviya N - B.Tech AIML",
      "Demonstration Ready: Code files and step-by-step setup details are available in the project package.",
      "Thank you for your time. The candidate is ready to address any queries from the Commission."
    ],
    notes: "Politely thank the committee. Keep your slides open on this screen to display your name and degree during the question-and-answer session."
  }
];
