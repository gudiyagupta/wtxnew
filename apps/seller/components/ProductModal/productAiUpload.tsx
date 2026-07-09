﻿'use client';
import React, { useEffect, useRef, useState } from "react";
import { ProgressBar } from "react-bootstrap";
import { Camera, Loader2, Upload, X, FileText } from "lucide-react";
import toast from "react-hot-toast";
import "./productCreation.css";
import { SELLER_AI_PRODUCT_URL } from "apps/seller/constants";

type Step = "ai-upload" | "ai-preview" | "ai-processing";
type UploadType = "image" | "docs";

interface Props {
  show: boolean;
  onHide: () => void;
  onSuccess?: (data: any) => void;
  setaitype?: (type: UploadType) => void;
  disableSlideOver?: boolean;
}

const stepsHeader = ["File Upload", "Review & Save"];
const MAX_FILE_SIZE_MB = 5;

const resolveUploadType = (file: File): UploadType => {
  const name = file.name.toLowerCase();
  if (
    file.type.startsWith("image/") ||
    [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"].some((ext) =>
      name.endsWith(ext)
    )
  ) {
    return "image";
  }
  return "docs";
};

const getStepIndex = (current: Step) =>
  current === "ai-upload" || current === "ai-preview" ? 0 : 1;

export default function ProductAIUploadModal({
  show,
  onHide,
  onSuccess,
  setaitype,
  disableSlideOver = false,
}: Props) {
  if (!show) return null;

  const [step, setStep] = useState<Step>("ai-upload");
  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [progressStep, setProgressStep] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [uploadType, setUploadType] = useState<UploadType | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Lock body scroll when panel is open
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [show]);

  const validateFileSize = (f: File) => {
    if (f.size === 0) {
      toast.error("File is empty. Please select a valid file.");
      return false;
    }

    if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast.error(`File size too large. Max allowed is ${MAX_FILE_SIZE_MB} MB.`);
      return false;
    }

    return true;
  };

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setObjectUrl(null);
    return undefined;
  }, [file]);

  const reset = () => {
    setStep("ai-upload");
    setFile(null);
    setObjectUrl(null);
    setProgressStep(0);
    setUploadType(null);
    stopCamera();
  };

  const closeModal = () => {
    reset();
    onHide();
  };

  const handleCloseButtonClick = () => {
    closeModal();
    if (typeof window !== "undefined") {
      window.location.href = "/app/product";
    }
  };

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected || !validateFileSize(selected)) return;

    const type = resolveUploadType(selected);
    setUploadType(type);
    setFile(selected);
    setStep("ai-preview");
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped || !validateFileSize(dropped)) return;

    const type = resolveUploadType(dropped);
    setUploadType(type);
    setFile(dropped);
    setStep("ai-preview");
  };

  const removeFile = () => {
    setFile(null);
    setObjectUrl(null);
    setStep("ai-upload");
    setUploadType(null);
  };

  const startProcessing = async () => {
    if (!file || !uploadType) return;

    setStep("ai-processing");
    setProgressStep(0);

    try {
      const formData = new FormData();
      if (uploadType === "image") {
        formData.append("images", file);
      } else {
        formData.append("file", file);
      }

      const endpoint =
        uploadType === "image"
          ? `${SELLER_AI_PRODUCT_URL}ai_autofill`
          : `${SELLER_AI_PRODUCT_URL}extract`;

      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      setaitype?.(uploadType);

      if (res.status === 400) {
        setStep("ai-upload");
        toast.error(
          "The uploaded image does not appear to be a product or packaged product. Please upload a valid product image."
        );
        return;
      }

      if (res.status === 413) {
        setStep("ai-upload");
        toast.error("Request entity too large. Please upload a file under 5MB.");
        return;
      }

      const data = await res.json();
      if (onSuccess) onSuccess(data);

      let i = 0;
      const t = setInterval(() => {
        i += 1;
        setProgressStep(i);
        if (i >= 4) {
          clearInterval(t);
          closeModal();
          toast.success(
            uploadType === "image"
              ? "AI successfully extracted product data!"
              : "AI successfully extracted file content!"
          );
        }
      }, 800);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Something went wrong while processing file");
      reset();
    }
  };

  const renderHeader = () => {
    const currentIndex = getStepIndex(step);

    return (
      <div className="aiu-stepper mb-3 mb-sm-4">
        {stepsHeader.map((label, index) => {
          const state =
            index < currentIndex ? "done" : index === currentIndex ? "active" : "idle";

          return (
            <React.Fragment key={label}>
              <div className={`aiu-step ${state}`}>
                <div className="aiu-step-circle">{index + 1}</div>
                <div className="aiu-step-label">{label}</div>
              </div>
              {index < stepsHeader.length - 1 && (
                <div className={`aiu-step-connector ${state === "done" ? "done" : ""}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      setStream(mediaStream);
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play().catch((err) => console.error("Video play failed:", err));
      };
    }
  }, [stream]);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);

    canvasRef.current.toBlob((blob) => {
      if (blob) {
        const captured = new File([blob], "captured.jpg", { type: "image/jpeg" });
        if (validateFileSize(captured)) {
          setFile(captured);
          setUploadType("image");
          setStep("ai-preview");
        }
        stopCamera();
      }
    }, "image/jpeg");
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
  };

  const renderPreview = () => {
    if (!file || !objectUrl) return null;

    const isImage = file.type.startsWith("image/");
    const isPDF = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isDoc =
      file.type.includes("word") ||
      file.name.toLowerCase().endsWith(".doc") ||
      file.name.toLowerCase().endsWith(".docx");

    return (
      <div className="pc-preview">
        {isImage ? (
          <img src={objectUrl} alt="Preview" className="pc-preview-img" />
        ) : isPDF ? (
          <iframe
            src={objectUrl}
            title="PDF Preview"
            style={{ width: "100%", height: "400px", border: "1px solid #ddd" }}
          />
        ) : isDoc ? (
          <div className="text-center py-5 border rounded bg-light" style={{ width: "100%" }}>
            <FileText size={40} className="text-secondary mb-2" />
            <div className="fw-bold">{file.name}</div>
            <div className="text-muted small">(DOC/DOCX preview not supported)</div>
          </div>
        ) : null}

        <button className="pc-delete" type="button" aria-label="Remove file" onClick={removeFile}>
          <X size={16} />
        </button>
      </div>
    );
  };

  if (!show) return null;

  return (
    <>
      {/* Custom backdrop - immune to Bootstrap native JS conflicts */}
      {!disableSlideOver && (
        <div className="aiu-custom-backdrop" />
      )}

      {/* Slide-in panel */}
      <div className={`aiu-panel${disableSlideOver ? ' aiu-panel-static' : ''}`}>
        <div className="aiu-shell">
          <div className="aiu-header">
            <div className="aiu-title">AI Mode</div>
            <button
              type="button"
              className="aiu-close-btn"
              onClick={handleCloseButtonClick}
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="aiu-body p-3 p-sm-4">
            <div className="text-center mb-3">
              <h5 className="aiu-heading mb-1">Capture or upload product image/file</h5>
              <p className="aiu-subtitle mb-0">
                Upload product image or PDF/DOC file. AI will extract details automatically.
              </p>
            </div>

            {renderHeader()}

            {step === "ai-upload" && !stream && (
              <div
                className="pc-upload-zone"
                onDrop={onDrop}
                onDragOver={(e) => e.preventDefault()}
                role="button"
                tabIndex={0}
              >
                <div className="aiu-actions">
                  <button
                    type="button"
                    className="aiu-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={18} color="#111827" />
                    Choose File
                  </button>

                  <button type="button" className="aiu-btn" onClick={startCamera}>
                    <Camera size={18} color="#111827" />
                    Take Photo
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  hidden
                  onChange={onPickFile}
                />

                <div className="pc-upload-title">Add Product (Image, PDF, DOCX)</div>
                <div className="pc-upload-hint">
                  Drag and drop your file here or use buttons above
                </div>
              </div>
            )}

            {step === "ai-upload" && stream && (
              <div className="pc-camera-view text-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ width: "100%", maxHeight: "400px", background: "#000" }}
                />
                <canvas ref={canvasRef} style={{ display: "none" }} />

                <div className="d-flex justify-content-center gap-2 mt-3 flex-wrap">
                  <button type="button" className="aiu-btn" onClick={capturePhoto}>
                    <Camera className="me-1" size={18} color="#111827" />
                    Capture
                  </button>
                  <button type="button" className="aiu-btn" onClick={stopCamera}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {step === "ai-preview" && (
              <>
                <div className="text-center mb-3">
                  <h5 className="aiu-heading mb-1">
                    Review Uploaded {uploadType === "image" ? "Image" : "File"}
                  </h5>
                  <p className="aiu-subtitle mb-0">
                    Review your {uploadType}. You can re-upload or confirm to proceed.
                  </p>
                </div>

                {renderPreview()}

                <div className="d-flex justify-content-center gap-2 mt-3 flex-wrap">
                  <button type="button" className="aiu-btn" onClick={() => setStep("ai-upload")}>
                    <Upload size={18} color="#111827" />
                    Re-upload
                  </button>

                  <button type="button" className="aiu-btn aiu-btn-primary" onClick={startProcessing}>
                    Confirm & Proceed
                  </button>
                </div>
              </>
            )}

            {step === "ai-processing" && (
              <div className="pc-processing">
                <div className="pc-spinner">
                  <Loader2 className="pc-spin" size={26} />
                </div>
                <div className="pc-processing-title">AI Processing in Progress</div>
                <p className="pc-subtitle text-center mb-4">
                  This usually takes 10-15 seconds
                </p>

                <ProgressBar className="pc-progress my-3" now={(progressStep / 4) * 100} />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
