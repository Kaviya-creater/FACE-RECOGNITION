export interface CodeFile {
  name: string;
  path: string;
  language: string;
  code: string;
}

export const PythonProjectStructure = [
  { type: 'dir', name: 'dataset', children: [] },
  { type: 'dir', name: 'models', children: [] },
  { type: 'dir', name: 'src', children: [
    { type: 'file', name: 'detector.py' },
    { type: 'file', name: 'trainer.py' },
    { type: 'file', name: 'recognizer.py' }
  ]},
  { type: 'file', name: 'main.py' },
  { type: 'file', name: 'requirements.txt' },
  { type: 'file', name: 'README.md' }
];

export const pythonCodeFiles: CodeFile[] = [
  {
    name: 'requirements.txt',
    path: 'requirements.txt',
    language: 'plaintext',
    code: `# Face Recognition System - Academic Submission Requirements
# Suitable for both VS Code (Local Environment) and Google Colab
opencv-python>=4.8.0.76
opencv-contrib-python>=4.8.0.76
numpy>=1.22.0
Pillow>=9.0.0
`
  },
  {
    name: 'detector.py',
    path: 'src/detector.py',
    language: 'python',
    code: `import cv2
import os

class FaceDetector:
    """
    Handles face detection utilizing OpenCV's Haar Cascade classifier.
    Designed with academic rigor, featuring robust validation and fallback paths.
    """
    def __init__(self, cascade_path=None):
        # Default path relative to the script execution folder or system fallback
        if cascade_path is None:
            # Look up standard OpenCV pre-installed xml files first or fallback locally
            self.cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        else:
            self.cascade_path = cascade_path
            
        if not os.path.exists(self.cascade_path):
            raise FileNotFoundError(f"Haar Cascade XML not found at: {self.cascade_path}")
            
        self.face_cascade = cv2.CascadeClassifier(self.cascade_path)
        if self.face_cascade.empty():
            raise IOError("Failed to load Haar Cascade Classifer. The XML file might be corrupted.")

    def detect_faces(self, gray_frame, scale_factor=1.2, min_neighbors=5, min_size=(30, 30)):
        """
        Detects faces in a grayscale image frame.
        
        Parameters:
            gray_frame (numpy.ndarray): Grayscale input image.
            scale_factor (float): How much the image size is reduced at each image scale.
            min_neighbors (int): How many neighbors each candidate rectangle should have to retain it.
            min_size (tuple): Minimum possible object size to detect.
            
        Returns:
            list of tuple: Rectangles coordinates [(x, y, w, h), ...] where faces are detected.
        """
        if gray_frame is None:
            raise ValueError("Input frame is null or empty.")
            
        if len(gray_frame.shape) != 2:
            # Gracefully convert to grayscale if a color image is inadvertently provided
            gray_frame = cv2.cvtColor(gray_frame, cv2.COLOR_BGR2GRAY)
            
        faces = self.face_cascade.detectMultiScale(
            gray_frame,
            scaleFactor=scale_factor,
            minNeighbors=min_neighbors,
            minSize=min_size
        )
        return faces
`
  },
  {
    name: 'trainer.py',
    path: 'src/trainer.py',
    language: 'python',
    code: `import cv2
import os
import numpy as np
from PIL import Image

class FaceTrainer:
    """
    Handles dataset loading, preprocessing, and model training
    using Local Binary Patterns Histograms (LBPH) facial recognition algorithm.
    """
    def __init__(self, dataset_dir="dataset", model_save_path="models/face_trained.yml"):
        self.dataset_dir = dataset_dir
        self.model_save_path = model_save_path
        
        # Initialize the Local Binary Patterns Histograms Face Recognizer
        # Requires 'opencv-contrib-python' to access the face submodule
        try:
            self.recognizer = cv2.face.LBPHFaceRecognizer_create(
                radius=1,
                neighbors=8,
                grid_x=8,
                grid_y=8,
                threshold=100.0  # Safe default confidence ceiling
            )
        except AttributeError as e:
            raise ImportError(
                "cv2.face module is unavailable. Please ensure 'opencv-contrib-python' "
                "is installed instead of 'opencv-python' (standard)."
            ) from e

    def prepare_dataset(self):
        """
        Traverses the 'dataset' directory to parse folders and extract grayscale
        cropped faces paired with unique, integer-based user labels.
        
        Returns:
            tuple: (face_samples, ids, label_map)
                face_samples (list): Cropped grayscale face matrices.
                ids (list): Integer label list.
                label_map (dict): Maps integer ID back to String folder names.
        """
        if not os.path.exists(self.dataset_dir) or len(os.listdir(self.dataset_dir)) == 0:
            raise FileNotFoundError(f"The dataset directory '{self.dataset_dir}' is empty or missing.")

        face_samples = []
        ids = []
        label_map = {}  # Resolves integer index back to text name (e.g. {1: "Kaviya"})
        current_id = 0

        # Traverse dataset subdirectories corresponding to subject names
        # dataset/Kaviya/face1.jpg
        for item in sorted(os.listdir(self.dataset_dir)):
            subject_path = os.path.join(self.dataset_dir, item)
            
            if os.path.isdir(subject_path):
                # Bind folder name to a unique identifier integer
                label_map[current_id] = item
                print(f"[*] Mapping Subject: '{item}' -> Label ID: {current_id}")
                
                # Loop through all files in subject folder
                for file_name in os.listdir(subject_path):
                    if file_name.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
                        img_path = os.path.join(subject_path, file_name)
                        try:
                            # Open image in grayscale mode using PIL and convert to numpy array
                            pil_img = Image.open(img_path).convert('L')
                            img_numpy = np.array(pil_img, 'uint8')
                            
                            face_samples.append(img_numpy)
                            ids.append(current_id)
                        except Exception as file_err:
                            print(f"[!] Warning: Skipping corrupted file '{img_path}': {file_err}")
                
                current_id += 1

        return face_samples, np.array(ids, dtype=np.int32), label_map

    def train_model(self):
        """
        Orchestrates full dataset collection, compiles weights, trains the
        LBPH face model, and serializes the local XML/YML training metrics.
        """
        print("[*] Commencing training process. Extracting face arrays...")
        faces, ids, label_map = self.prepare_dataset()
        
        if len(faces) == 0:
            raise ValueError("No valid training samples available. Cannot finalize model extraction.")
            
        print(f"[*] Training on {len(faces)} unique samples covering {len(np.unique(ids))} class labels.")
        
        # Feed facial vectors & ids to the LBPH weight compiler
        self.recognizer.train(faces, ids)
        
        # Ensure target models directory exists prior to saving
        os.makedirs(os.path.dirname(self.model_save_path), exist_ok=True)
        self.recognizer.write(self.model_save_path)
        print(f"[+] Success: Trained weights successfully saved at: '{self.model_save_path}'")
        
        # Save structural mapping indices alongside the weights for runtime deserialization
        map_path = self.model_save_path.replace('.yml', '_map.txt')
        with open(map_path, 'w') as f:
            for idx, name in label_map.items():
                f.write(f"{idx}:{name}\\n")
        print(f"[+] Structural label mapping saved at: '{map_path}'")
        
        return len(faces), len(np.unique(ids))
`
  },
  {
    name: 'recognizer.py',
    path: 'src/recognizer.py',
    language: 'python',
    code: `import cv2
import os

class FaceRecognizer:
    """
    Integrates Haar Case Face Detection and LBPH Recognition models.
    Performs real-time face matching, matching predictions against confidence thresholds.
    """
    def __init__(self, model_path="models/face_trained.yml", cascade_path=None):
        self.model_path = model_path
        
        # Validate that the model file exists
        if not os.path.exists(self.model_path):
            raise FileNotFoundError(
                f"Trained model logic not found at: '{self.model_path}'. "
                "Please run training (trainer.py) before triggering inference operations."
            )
            
        # Dynamically link the Haar detector
        from src.detector import FaceDetector
        self.detector = FaceDetector(cascade_path)
        
        # Load the LBPH Recognizer
        try:
            self.recognizer = cv2.face.LBPHFaceRecognizer_create()
            self.recognizer.read(self.model_path)
        except AttributeError as e:
            raise ImportError("cv2.face missing. Install 'opencv-contrib-python'.") from e
            
        # Deserialise Label Mapping indices
        self.label_map = self.load_label_map()

    def load_label_map(self):
        """
        Restores integer-to-name label bindings from text descriptors.
        """
        map_path = self.model_path.replace('.yml', '_map.txt')
        label_map = {}
        if os.path.exists(map_path):
            with open(map_path, 'r') as f:
                for line in f:
                    if ':' in line:
                        idx_str, name = line.strip().split(':', 1)
                        label_map[int(idx_str)] = name
        return label_map

    def predict_frame(self, bgr_frame, confidence_threshold=70.0):
        """
        Performs face detection and classification on a single BGR color frame.
        
        Parameters:
            bgr_frame (numpy.ndarray): OpenCV BGR frame.
            confidence_threshold (float): LBPH distance metric cap. 
                 - Lower values indicate higher confidence in LBPH.
                 - If distance exceeds this threshold, labels face as "Unknown".
            
        Returns:
            numpy.ndarray: Annotated BGR frame containing bounding boxes and label tags.
            list: List of dictionaries detailing match queries.
        """
        if bgr_frame is None:
            return None, []
            
        gray = cv2.cvtColor(bgr_frame, cv2.COLOR_BGR2GRAY)
        
        # Use our loaded detector
        faces = self.detector.detect_faces(gray)
        detections_meta = []
        
        for (x, y, w, h) in faces:
            # Crop region of interest (ROI) for LBPH inference
            face_roi = gray[y:y+h, x:x+w]
            
            # Predict labels
            # predict() returns (assigned_label_id, distance)
            # Under standard LBPH, "distance" is inversely proportional to match quality
            label_id, distance = self.recognizer.predict(face_roi)
            
            # Formulate confidence metric: 0 means absolute match, higher is weaker
            # Let's map it into an academic friendly confidence metric percentage where:
            # Confidence % = max(0, 100 - distance)
            confidence_percentage = int(max(0, 100 - distance))
            
            # Threshold verification
            # In LBPH, distance values typically reside between 30 and 110.
            # Decent quality predictions possess distance < 75.
            if distance < confidence_threshold and label_id in self.label_map:
                name = self.label_map[label_id]
                status_text = f"{name} ({confidence_percentage}%)"
                color = (0, 255, 0) # Clear Green for verified matches
            else:
                name = "Unknown"
                status_text = "Unknown"
                color = (0, 0, 255) # Sharp Red for anomalies/unknowns
                
            # Maintain structural detection log metadata
            detections_meta.append({
                "bbox": (int(x), int(y), int(w), int(h)),
                "predicted_name": name,
                "confidence_score": confidence_percentage,
                "distance_metric": round(distance, 2)
            })

            # Draw visual bounding card
            cv2.rectangle(bgr_frame, (x, y), (x+w, y+h), color, 2)
            cv2.rectangle(bgr_frame, (x, y-30), (x+w, y), color, cv2.FILLED)
            cv2.putText(
                bgr_frame, 
                status_text, 
                (x + 5, y - 8), 
                cv2.FONT_HERSHEY_SIMPLEX, 
                0.6, 
                (255, 255, 255), 
                2
            )
            
        return bgr_frame, detections_meta
`
  },
  {
    name: 'main.py',
    path: 'main.py',
    language: 'python',
    code: `import cv2
import os
import sys
import numpy as np

# Append working directory to python paths
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from src.detector import FaceDetector
from src.trainer import FaceTrainer
from src.recognizer import FaceRecognizer

def clear_terminal():
    os.system('cls' if os.name == 'nt' else 'clear')

def capture_dataset_routine():
    clear_terminal()
    print("=========================================")
    # Visual Branding requested for student submission
    print("⭐ AIML FACIAL RECOGNITION DATASET CAPTURE ⭐")
    print("=========================================")
    print("Student: Kaviya N - B.Tech AIML\\n")
    
    name = input("[?] Enter the subject's name: ").strip()
    if not name:
        print("[!] Error: Subject name cannot be blank. Aborting.")
        input("\\nPress Enter to return to menu...")
        return
        
    subject_dir = os.path.join("dataset", name)
    os.makedirs(subject_dir, exist_ok=True)
    
    print("[*] Initializing webcam. Position your head inside the frame...")
    cam = cv2.VideoCapture(0)
    
    if not cam.isOpened():
        print("[!] Fail: No accessible webcam detected. Please verify drivers or ports.")
        input("\\nPress Enter to return to menu...")
        return
        
    try:
        detector = FaceDetector()
    except Exception as e:
        print(f"[!] Error loading classifier model: {e}")
        cam.release()
        input("\\nPress Enter to return to menu...")
        return
        
    captured_count = 0
    max_images = 30  # Optimized and standard set of training vectors for local LBPH
    
    print(f"[*] Capturing {max_images} facial frames. Turn your head slightly to feed variations.")
    print("[+] Press 'q' to stop early execution.")
    
    while True:
        ret, frame = cam.read()
        if not ret or frame is None:
            print("[!] Warn: Failed to extract frame stream.")
            break
            
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = detector.detect_faces(gray)
        
        # Render clean indicators
        display_frame = frame.copy()
        
        for (x, y, w, h) in faces:
            # Frame and indicator
            cv2.rectangle(display_frame, (x, y), (x+w, y+h), (255, 165, 0), 2)
            cv2.putText(
                display_frame, 
                f"Capturing: {captured_count}/{max_images}", 
                (x, y - 10), 
                cv2.FONT_HERSHEY_SIMPLEX, 
                0.6, 
                (255, 165, 0), 
                2
            )
            
            # Save cropped face ROI
            face_roi = gray[y:y+h, x:x+w]
            cropped_file = os.path.join(subject_dir, f"face_{captured_count}.jpg")
            
            # Standardise size (100x100 pixels) to increase LBPH spatial histogram alignment
            resized_face = cv2.resize(face_roi, (100, 100))
            cv2.imwrite(cropped_file, resized_face)
            captured_count += 1
            
        cv2.imshow("Dataset Capture Running...", display_frame)
        
        # Check escape sequence or index ceiling
        key = cv2.waitKey(100) & 0xFF
        if key == ord('q') or captured_count >= max_images:
            break
            
    cam.release()
    cv2.destroyAllWindows()
    print(f"\\n[+] Dataset compilation finished. Saved {captured_count} crops to '{subject_dir}/'")
    input("\\nPress Enter to return to menu...")

def train_dataset_routine():
    clear_terminal()
    print("=========================================")
    print("⭐ AIML LBHP FACIAL TRAINING SUITE ⭐")
    print("=========================================")
    try:
        trainer = FaceTrainer()
        samples, unique_classes = trainer.train_model()
        print(f"\\n[+] Training successfully completed!")
        print(f"    - Total processed vectors: {samples}")
        print(f"    - Distinct Subjects identified: {unique_classes}")
    except FileNotFoundError as e:
        print(f"\\n[!] Missing datasets: {e}")
    except Exception as e:
        print(f"\\n[!] Uncaught workflow transition failure: {e}")
        
    input("\\nPress Enter to return to menu...")

def live_recognition_routine():
    clear_terminal()
    print("=========================================")
    print("⭐ LIVE RECOGNITION FEED RUNNING ⭐")
    print("=========================================")
    
    try:
        recognizer = FaceRecognizer()
    except FileNotFoundError as e:
        print(f"\\n[!] Missing Model Configuration: {e}")
        print("    Run the 'Train' pipeline prior to starting Live inference.")
        input("\\nPress Enter to return to menu...")
        return
    except Exception as e:
        print(f"\\n[!] System failure: {e}")
        input("\\nPress Enter to return to menu...")
        return

    print("[*] Launching webcam pipeline...")
    cam = cv2.VideoCapture(0)
    
    if not cam.isOpened():
        print("[!] Fail: Webcam device could not be acquired.")
        input("\\nPress Enter to return to menu...")
        return
        
    print("[+] Model loaded successfully. Camera stream LIVE.")
    print("[+] Press 'q' to release camera stream and exit module.")
    
    while True:
        ret, frame = cam.read()
        if not ret or frame is None:
            print("[!] Warn: Failed to extract frame stream from sensor.")
            break
            
        # Perform LBPH predictions
        annotated_frame, detections = recognizer.predict_frame(frame)
        
        # Render feedback to screen
        cv2.imshow("Live Facial recognition Engine", annotated_frame)
        
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
            
    cam.release()
    cv2.destroyAllWindows()
    print("[*] Camera stream closed.")
    input("\\nPress Enter to return to menu...")

def static_image_routine():
    clear_terminal()
    print("=========================================")
    print("⭐ INFERENCE ON STATIC UPLOAD ⭐")
    print("=========================================")
    
    try:
        recognizer = FaceRecognizer()
    except FileNotFoundError as e:
        print(f"\\n[!] Missing Model Configuration: {e}")
        print("    Run the 'Train' pipeline prior to starting inference.")
        input("\\nPress Enter to return to menu...")
        return

    path = input("[?] Enter absolute or relative path to target image file: ").strip()
    if not os.path.exists(path):
        print(f"[!] Error: Image not found at path '{path}'.")
        input("\\nPress Enter to return to menu...")
        return
        
    frame = cv2.imread(path)
    if frame is None:
        print("[!] Error: Image file could not be parsed by OpenCV. Corrupted?")
        input("\\nPress Enter to return to menu...")
        return
        
    print("[*] Evaluating image pixels and performing face detections...")
    annotated_frame, detections = recognizer.predict_frame(frame)
    
    if len(detections) == 0:
        print("[*] Detection complete: No human face structures isolated.")
    else:
        print(f"[+] Detection complete: Isolated {len(detections)} face(s).")
        for i, det in enumerate(detections):
            print(f"    Face #{i+1}: Tagged: {det['predicted_name']} with Confidence: {det['confidence_score']}% (Distance score: {det['distance_metric']})")
            
    # Save the processed image out
    output_path = "models/output_recognition.jpg"
    cv2.imwrite(output_path, annotated_frame)
    print(f"\\n[+] Result visual written to workspace at: '{output_path}'")
    
    # Attempt simple display window
    try:
        cv2.imshow("Processed Output", annotated_frame)
        print("[+] Press any key in the window to close...")
        cv2.waitKey(0)
        cv2.destroyAllWindows()
    except Exception:
        print("[!] Note: Window display skipped (headless platform support active).")
        
    input("\\nPress Enter to return to menu...")

def main_menu():
    while True:
        clear_terminal()
        print("=================================================================")
        print("   🌟 OPENCV FACE RECOGNITION SYSTEM - ACADEMIC COMPANION 🌟")
        print("=================================================================")
        print("  Candidate: Kaviya N | Reg: B.Tech AIML (AI & Machine Learning)")
        print("  Supervised for Academic Evaluation & Mini-Project Submission")
        print("=================================================================")
        print("  [1] CAPTURE: Initialize camera & compile face datasets")
        print("  [2] TRAIN  : Compile local facial vectors & create LBPH weights")
        print("  [3] LIVE   : Launch real-time webcam facial verification feed")
        print("  [4] UPLOAD : Execute predictions on a static image file")
        print("  [5] EXIT   : Terminate system console")
        print("=================================================================")
        
        choice = input("[?] Match Menu Selection [1-5]: ").strip()
        if choice == '1':
            capture_dataset_routine()
        elif choice == '2':
            train_dataset_routine()
        elif choice == '3':
            live_recognition_routine()
        elif choice == '4':
            static_image_routine()
        elif choice == '5':
            print("\\n[*] Terminating process. Thank you.")
            sys.exit(0)
        else:
            print("\\n[!] Invalid input choice. Match values in index list.")
            input("Press Enter to continue...")

if __name__ == "__main__":
    main_menu()
`
  },
  {
    name: 'README.md',
    path: 'README.md',
    language: 'markdown',
    code: `# Face Recognition System - Academic Submission Bundle

**Author:** Kaviya N  
**Department:** B.Tech Artificial Intelligence and Machine Learning (AIML)  
**Academic Target:** Final-Year / Mini-Project Viva Submission  
**Architecture Theme:** Haar Cascade + Local Binary Patterns Histograms (LBPH)

---

## 📂 Project Structure
\`\`\`text
├── dataset/                    # Stores subject face cohorts in subdirectory groups
│   └── <subject_name>/         # Holds cropped gray-scale training samples (100x100 px)
├── models/                     # Holds serialized LBPH model weights and mapping records
│   ├── face_trained.yml        # Multi-class coordinate weight matrix 
│   └── face_trained_map.txt    # Maps index sequences back to Subject String labels
├── src/                        # Codebase modular packages
│   ├── __init__.py             # Identifies directory as python package
│   ├── detector.py             # Haar Cascade detection package wrapper
│   ├── trainer.py              # Feeds images matrix to model trainer
│   └── recognizer.py           # Multi-class inference client mapping classes and distances
├── main.py                     # Entrypoint CLI dashboard with graceful exceptions
└── requirements.txt            # Package list pinned for python workspaces
\`\`\`

---

## 🛠️ Environment Setups

### Workflow A: Local Setup (VS Code) - Recommended for Webcams
Local execution is the standard method for running webcam modules natively.

1. **Verify Python Installation**:
   Ensure you have **Python 3.9+** installed on your system. Run in terminal:
   \`\`\`bash
   python --version
   \`\`\`

2. **Clone/Unpack Project**:
   Open the parent folder directory in **VS Code**.

3. **Establish isolated Python environment**:
   \`\`\`bash
   # Windows PowerShell
   python -m venv venv
   .\\venv\\Scripts\\activate

   # macOS / Linux terminal
   python3 -m venv venv
   source venv/bin/activate
   \`\`\`

4. **Install necessary dependencies**:
   \`\`\`bash
   pip install --upgrade pip
   pip install -r requirements.txt
   \`\`\`

5. **Exempt Execution Restrictions (Local Machine Webcams)**:
   Connect your USB webcam. Launch the system orchestrator:
   \`\`\`bash
   python main.py
   \`\`\`

---

### Workflow B: Google Colab Setup (Headless Execution)
Since Google Colab operates inside cloud-hosted remote virtual machines, direct access to your local webcam input streams via standard \`cv2.VideoCapture(0)\` and window popping with \`cv2.imshow()\` is restricted. 

To overcome these constraints in Google Colab, execute operations as follows:

1. **Compress and Upload Worksheets**:
   Zip this directory structure and upload \`project.zip\` directly into your active Colab File Browser panel. Unpack it inside a Colab cell:
   \`\`\`python
   !unzip project.zip
   \`\`\`

2. **Install custom libraries**:
   Colab has pre-installed packages on standard VM images, but ensure OpenCV bindings match requirements:
   \`\`\`python
   !pip install -r requirements.txt
   \`\`\`

3. **Colab-adjusted Dataset Population**:
   Since capturing from real-time streams requires a browser custom JS gateway inside Colab notebooks, we recommend seeding the dataset manually by uploading standard face images of subjects into folders:
   - Create directories: \`dataset/Kaviya/\`, \`dataset/Professor_X/\`
   - Upload 10-15 static images per subject inside their respective subdirectories.

4. **Trigger CLI Training Pipeline**:
   Start training directly via the terminal execution:
   \`\`\`python
   !python main.py
   # Inside input prompts, dial option [2] to compile the LBPH models
   \`\`\`

5. **Evaluate Static Images (Using Colab Patches)**:
   Google Colab renders images inline using \`google.colab.patches.cv2_imshow\` instead of \`cv2.imshow\`.
   Run Option \`[4]\` in your prompt to predict labels for a static image, or write a quick evaluation script as follows inside a Colab cell:
   \`\`\`python
   import cv2
   from google.colab.patches import cv2_imshow
   from src.recognizer import FaceRecognizer

   # Load recognizer
   recognizer = FaceRecognizer(model_path="models/face_trained.yml")
   
   # Load image path
   im = cv2.imread("dataset/Kaviya/face_0.jpg")
   annotated_im, logs = recognizer.predict_frame(im)
   
   # Print detection stats and show inline
   print("Predictions Metas:", logs)
   cv2_imshow(annotated_im)
   \`\`\`
`
  }
];
