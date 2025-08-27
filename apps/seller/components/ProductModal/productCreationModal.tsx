import React, { useEffect, useRef, useState } from "react";
import { Modal, Button, ProgressBar } from "react-bootstrap";
import {
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import "./productCreation.css";

type Step = "choose" | "ai-upload" | "ai-preview" | "ai-processing";

interface Props {
  show: boolean;
  onHide: () => void;
  onManualMode?: () => void; // optional callback when user chooses Manual Mode
}

const stepsHeader = ["Choose Mode", "Product Input", "Review & Save"];

export default function ProductCreateModal({
  show,
  onHide,
  onManualMode,
}: Props) {
  const [step, setStep] = useState<Step>("choose");
  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [progressStep, setProgressStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // clean object URL
  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setObjectUrl(null);
  }, [file]);

  const reset = () => {
    setStep("choose");
    setFile(null);
    setObjectUrl(null);
    setProgressStep(0);
  };

  const closeModal = () => {
    reset();
    onHide();
  };

  const chooseAI = () => setStep("ai-upload");

  const chooseManual = () => {
    onManualMode?.();
    closeModal();
  };

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setStep("ai-preview");
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) {
      setFile(f);
      setStep("ai-preview");
    }
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const removeImage = () => {
    setFile(null);
    setObjectUrl(null);
    setStep("ai-upload");
  };

  const startProcessing = () => {
    setStep("ai-processing");
    setProgressStep(0);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setProgressStep(i);
      if (i >= 4) clearInterval(t);
    }, 1200);
  };

  // header progress (breadcrumb-style)
  const renderHeader = () => (
    <div className="pc-stepper mb-4">
      {stepsHeader.map((label, i) => {
        const currentIndex =
          step === "choose"
            ? 0
            : step === "ai-upload" || step === "ai-preview"
            ? 1
            : 2;
        const state =
          i < currentIndex ? "done" : i === currentIndex ? "active" : "idle";
        return (
          <div key={label} className={`pc-step pc-${state}`}>
            <div className="pc-dot" />
            <div className="pc-step-label">{label}</div>
            {i < stepsHeader.length - 1 && <div className="pc-connector" />}
          </div>
        );
      })}
    </div>
  );

  return (
    <Modal
      show={show}
      onHide={closeModal}
      centered
      size="lg"
      contentClassName="pc-modal-content"
      dialogClassName="pc-modal-dialog"
      backdropClassName="pc-backdrop"
    >
      <button
        aria-label="Close"
        className="btn pc-close"
        onClick={closeModal}
        type="button"
      >
        <X size={20} />
      </button>

      <div className="p-3 p-sm-4">
        {renderHeader()}

        {/* CHOOSE MODE */}
        {step === "choose" && (
          <>
            <h5 className="text-center fw-bold mb-4">
              How would you like to add your product?
            </h5>
            <div className="d-flex flex-column flex-md-row gap-3">
              <div className="pc-mode-card">
                <div className="pc-mode-icon">
                  <ImageIcon size={22} />
                </div>
                <div className="pc-mode-title">AI Mode</div>
                <ul className="pc-bullets">
                  <li>Automatic product recognition</li>
                  <li>OCR for packaged products</li>
                  <li>Auto-filled descriptions</li>
                  <li>Time-saving & accurate</li>
                </ul>
                <div className="d-grid">
                  <Button className="pc-btn-primary" onClick={chooseAI}>
                    Use AI Mode
                  </Button>
                </div>
              </div>

              <div className="pc-mode-card">
                <div className="pc-mode-icon">
                  <CheckCircle2 size={22} />
                </div>
                <div className="pc-mode-title">Manual Mode</div>
                <ul className="pc-bullets">
                  <li>Complete control over details</li>
                  <li>Custom product descriptions</li>
                  <li>Perfect for unique products</li>
                </ul>
                <div className="d-grid">
                  <Button className="pc-btn-ghost" onClick={chooseManual}>
                    Use Manual Mode
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* AI UPLOAD */}
        {step === "ai-upload" && (
          <>
            <h5 className="text-center fw-bold mb-3">
              Capture or Upload Product Image
            </h5>
            <p className="pc-subtitle text-center mb-4">
              Take a clear photo of your product or upload an existing image.
              Our AI will extract all relevant information automatically.
            </p>

            <div
              className="pc-upload-zone"
              onDrop={onDrop}
              onDragOver={onDragOver}
              role="button"
              tabIndex={0}
            >
              <Upload className="pc-upload-icon" size={40} />
              <div className="pc-upload-title">Add Product Image</div>
              <div className="pc-upload-hint">
                Drag and drop your image here, or click to browse
              </div>

              <div className="d-flex gap-2 mt-3 justify-content-center">
                <Button
                  className="pc-btn-soft"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="me-2" size={18} />
                  Upload Image
                </Button>

                {/* mobile will open camera; desktop shows file chooser */}
                <Button
                  className="pc-btn-soft"
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera className="me-2" size={18} />
                  Take Photo
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={onPickFile}
              />

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={onPickFile}
              />
            </div>

            <div className="pc-tips mt-3">
              <div className="pc-tip-title">Tips for better AI recognition</div>
              <ul className="mb-0">
                <li>Ensure good lighting and clear image quality</li>
                <li>Keep the product centered in the frame</li>
                <li>For packaged products, make labels clearly visible</li>
                <li>Avoid reflections and shadows when possible</li>
              </ul>
            </div>
          </>
        )}

        {/* AI PREVIEW */}
        {step === "ai-preview" && objectUrl && (
          <>
            <h5 className="text-center fw-bold mb-3">
              Capture or Upload Product Image
            </h5>
            <p className="pc-subtitle text-center mb-4">
              Review your image. You can retake or proceed.
            </p>

            <div className="pc-preview">
              <img src={objectUrl} alt="Preview" className="pc-preview-img" />

              {/* red cancel icon in the top-right like the screenshot */}
              <button
                className="pc-delete"
                type="button"
                aria-label="Remove image"
                onClick={removeImage}
              >
                <X size={16} />
              </button>
            </div>

            <div className="d-flex justify-content-center gap-2 mt-3">
              <Button className="pc-btn-soft" onClick={() => setStep("ai-upload")}>
                <Camera size={18} className="me-2" />
                Retake Photo
              </Button>

              <Button className="pc-btn-primary" onClick={startProcessing}>
                Confirm & Proceed
              </Button>
            </div>

            <div className="pc-tips mt-3">
              <div className="pc-tip-title">Tips for better AI recognition</div>
              <ul className="mb-0">
                <li>Ensure good lighting and clear image quality</li>
                <li>Keep the product centered in the frame</li>
                <li>Make labels clearly visible</li>
                <li>Avoid reflections and shadows</li>
              </ul>
            </div>
          </>
        )}

        {/* AI PROCESSING */}
        {step === "ai-processing" && (
          <>
            <h5 className="text-center fw-bold mb-3">
              Processing Your Product Image
            </h5>
            <p className="pc-subtitle text-center mb-4">
              Our AI is analyzing your image and extracting product information…
            </p>

            <div className="pc-processing">
              <div className="pc-spinner">
                <Loader2 className="pc-spin" size={28} />
              </div>
              <div className="pc-processing-title">
                AI Processing in Progress
              </div>
              <div className="pc-processing-hint">This usually takes 10–15 seconds</div>

              <ProgressBar
                className="pc-progress my-3"
                now={(progressStep / 4) * 100}
              />

              <div className="pc-status-list">
                <div className={`pc-status ${progressStep >= 1 ? "ok" : ""}`}>
                  <span className="pc-status-dot" />
                  Image uploaded successfully
                </div>
                <div className={`pc-status ${progressStep >= 2 ? "warn" : ""}`}>
                  <span className="pc-status-dot" />
                  Analyzing product type…
                </div>
                <div className={`pc-status ${progressStep >= 3 ? "info" : ""}`}>
                  <span className="pc-status-dot" />
                  Extracting text and labels…
                </div>
                <div className={`pc-status ${progressStep >= 4 ? "brand" : ""}`}>
                  <span className="pc-status-dot" />
                  Generating description…
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
