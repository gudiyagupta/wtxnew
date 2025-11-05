// import React, { useEffect, useRef, useState } from 'react';
// import { Modal, ProgressBar } from 'react-bootstrap';
// import { Camera, Loader2, Upload, X ,NotepadText} from 'lucide-react';
// // import { toast } from 'react-toastify';
// import toast from 'react-hot-toast';
// import 'react-toastify/dist/ReactToastify.css';
// import './productCreation.css';
// import { SELLER_AI_PRODUCT_URL } from 'apps/seller/constants';

// type Step = 'ai-upload' | 'ai-preview' | 'ai-processing';

// interface Props {
//   show: boolean;
//   onHide: () => void;
//   onSuccess?: (data: any) => void;
// }

// const stepsHeader = ['Image Upload', 'Review & Save'];

// export default function ProductAIUploadModal({
//   show,
//   onHide,
//   onSuccess,
// }: Props) {
//   const [step, setStep] = useState<Step>('ai-upload');
//   const [file, setFile] = useState<File | null>(null);
//   const [objectUrl, setObjectUrl] = useState<string | null>(null);
//   const [progressStep, setProgressStep] = useState(0);
//   const [stream, setStream] = useState<MediaStream | null>(null);

//   const videoRef = useRef<HTMLVideoElement | null>(null);
//   const canvasRef = useRef<HTMLCanvasElement | null>(null);
//   const fileInputRef = useRef<HTMLInputElement | null>(null);
//   const cameraInputRef = useRef<HTMLInputElement | null>(null);
// const MAX_FILE_SIZE_MB = 5;

// const validateFileSize = (f: File) => {
//   if (f.size === 0) {
//     toast.error("File is empty. Please select a valid file.");
//     return false;
//   }

//   if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
//     toast.error(`File size too large. Max allowed is ${MAX_FILE_SIZE_MB} MB.`);
//     return false;
//   }

//   return true;
// };

//   // clean object URL
//   useEffect(() => {
//     if (file) {
//       const url = URL.createObjectURL(file);
//       setObjectUrl(url);
//       return () => URL.revokeObjectURL(url);
//     }
//     setObjectUrl(null);
//   }, [file]);

//   const reset = () => {
//     setStep('ai-upload');
//     setFile(null);
//     setObjectUrl(null);
//     setProgressStep(0);
//     stopCamera();
//   };

//   const closeModal = () => {
//     reset();
//     onHide();
//   };

//   const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const f = e.target.files?.[0];
//     if (f &&  validateFileSize(f)) {
//       setFile(f);
//       setStep('ai-preview');
//     }
//   };

//   const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
//     e.preventDefault();
//     const f = e.dataTransfer.files?.[0];
//     if (f &&  validateFileSize(f)) {
//       setFile(f);
//       setStep('ai-preview');
//     }
//   };

//   const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
//     e.preventDefault();
//   };

//   const removeImage = () => {
//     setFile(null);
//     setObjectUrl(null);
//     setStep('ai-upload');
//   };

//   // 🔥 Call API after confirm
//   const startProcessing = async () => {
//     if (!file) return;

//     setStep('ai-processing');
//     setProgressStep(0);

//     try {
//       const formData = new FormData();
//       formData.append('images', file);

//       const res = await fetch(`${SELLER_AI_PRODUCT_URL}ai_autofill`, {
//         method: 'POST',
//         body: formData,
//       });

//       if (!res.ok) {
//         toast.error('Failed to process image');
//       }

//       const data = await res.json();

//       if (onSuccess) onSuccess(data);

//       let i = 0;
//       const t = setInterval(() => {
//         i += 1;
//         setProgressStep(i);
//         if (i >= 4) {
//           clearInterval(t);
//           closeModal();
//           toast.success('AI successfully extracted product data!');
//         }
//       }, 800);
//     } catch (err: any) {
//       console.error(err);
//       toast.error(err.message || 'Something went wrong while processing image');
//       reset();
//     }
//   };

//   // header progress
//   const renderHeader = () => (
//     <div className="pc-stepper mb-4">
//       {stepsHeader.map((label, i) => {
//         const currentIndex =
//           step === 'ai-upload' || step === 'ai-preview' ? 0 : 1;
//         const state =
//           i < currentIndex ? 'done' : i === currentIndex ? 'active' : 'idle';
//         return (
//           <div key={label} className={`pc-step pc-${state}`}>
//             <div className="pc-dot" />
//             <div className="pc-step-label">{label}</div>
//             {i < stepsHeader.length - 1 && <div className="pc-connector" />}
//           </div>
//         );
//       })}
//     </div>
//   );

//   const startCamera = async () => {
//     try {
//       const mediaStream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: 'user' }, // 👈 "user" = selfie, "environment" = rear
//         audio: false,
//       });
//       setStream(mediaStream);
//     } catch (err) {
//       console.error('Camera access denied:', err);
//       // alert('Camera not accessible. Please allow camera permissions.');
//     }
//   };

//   // attach stream to video
//   useEffect(() => {
//     if (videoRef.current && stream) {
//       videoRef.current.srcObject = stream;
//       videoRef.current.onloadedmetadata = () => {
//         videoRef.current?.play().catch((err) => {
//           console.error('Video play failed:', err);
//         });
//       };
//     }
//   }, [stream]);

//   const capturePhoto = () => {
//     if (!videoRef.current || !canvasRef.current) return;
//     const ctx = canvasRef.current.getContext('2d');
//     if (!ctx) return;

//     canvasRef.current.width = videoRef.current.videoWidth;
//     canvasRef.current.height = videoRef.current.videoHeight;
//     ctx.drawImage(videoRef.current, 0, 0);

//     canvasRef.current.toBlob((blob) => {
//       if (blob) {
//         const file = new File([blob], 'captured.jpg', { type: 'image/jpeg' });
//          if (validateFileSize(file)) {
//         setFile(file);
//         setStep('ai-preview');
//       }
//       stopCamera();
//       }
//     }, 'image/jpeg');
//   };

//   const stopCamera = () => {
//     stream?.getTracks().forEach((track) => track.stop());
//     setStream(null);
//   };

//   return (
//     <Modal
//       show={show}
//       centered
//       size="lg"
//       contentClassName="pc-modal-content"
//       dialogClassName="pc-modal-dialog"
//       backdropClassName="pc-backdrop"
//       // onHide={onHide}
//     >
//       <div className="p-3 p-sm-4">
//         {renderHeader()}

//         {/* --- upload UI --- */}
//         {step === 'ai-upload' && !stream && (
//           <>
//             <h5 className="text-center fw-bold mb-3">
//               Capture or Upload Product Image
//             </h5>
//             <p className="pc-subtitle text-center mb-4">
//               Take a clear photo of your product or upload an existing image.
//               Our AI will extract all relevant information automatically.
//             </p>

//             <div
//               className="pc-upload-zone"
//               onDrop={onDrop}
//               onDragOver={onDragOver}
//               role="button"
//               tabIndex={0}
//             >
//               <Upload className="pc-upload-icon" size={40} />
//               <div className="pc-upload-title">Add Product (Image,pdf,docx)</div>
//               <div className="pc-upload-hint">
//                 Drag and drop your image,pdf,docx here or click to browse
//               </div>

//               <div className="d-flex gap-2 mt-3 justify-content-center">
//                 <button
//                   className="btn btn-dark mb-1"
//                   onClick={() => fileInputRef.current?.click()}
//                 >
//                   <Upload className="me-2" size={18} />
//                   Upload Image
//                 </button>

//                 <button className="btn btn-dark mb-1" onClick={startCamera}>
//                   <Camera className="me-2" size={18} />
//                   Take Photo
//                 </button>
//                  <button
//                   className="btn btn-dark mb-1"
//                   onClick={() => fileInputRef.current?.click()}
//                 >
//                   <NotepadText className="me-2" size={18} />
//                   Upload File (support PDF and DOCS)
//                 </button>
//               </div>

//               <input
//                 ref={fileInputRef}
//                 type="file"
//                 accept="image/*"
//                 hidden
//                 onChange={onPickFile}
//               />

//               <input
//                 ref={cameraInputRef}
//                 type="file"
//                 accept="image/*"
//                 capture="environment"
//                 hidden
//                 onChange={onPickFile}
//               />
//             </div>
//           </>
//         )}

//         {/* --- camera capture UI --- */}
//         {step === 'ai-upload' && stream && (
//           <div className="pc-camera-view text-center">
//             <video
//               ref={videoRef}
//               autoPlay
//               playsInline
//               muted
//               style={{ width: '100%', maxHeight: '400px', background: '#000' }}
//             />
//             <canvas ref={canvasRef} style={{ display: 'none' }} />

//             <div className="d-flex justify-content-center gap-2 mt-3">
//               <button className="btn btn-dark mb-1" onClick={capturePhoto}>
//                 <Camera className="me-2" size={18} />
//                 Capture
//               </button>
//               <button
//                 className="btn btn-outline-secondary mb-1"
//                 onClick={stopCamera}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         )}

//         {/* --- preview UI --- */}
//         {step === 'ai-preview' && objectUrl && (
//           <>
//             <h5 className="text-center fw-bold mb-3">
//               Capture or Upload Product Image
//             </h5>
//             <p className="pc-subtitle text-center mb-4">
//               Review your image. You can retake or proceed.
//             </p>

//             <div className="pc-preview">
//               <img src={objectUrl} alt="Preview" className="pc-preview-img" />
//               <button
//                 className="pc-delete"
//                 type="button"
//                 aria-label="Remove image"
//                 onClick={removeImage}
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="d-flex justify-content-center gap-2 mt-3">
//               <button
//                 className="btn btn-dark mb-1"
//                 onClick={() => {
//                   stopCamera();
//                   setStep('ai-upload');
//                 }}
//               >
//                 <Camera size={18} className="me-2" />
//                 Retake Photo
//               </button>

//               <button className="btn btn-dark mb-1" onClick={startProcessing}>
//                 Confirm & Proceed
//               </button>
//             </div>
//           </>
//         )}

//         {/* --- processing UI --- */}
//         {step === 'ai-processing' && (
//           <div className="pc-processing">
//             <Loader2 className="pc-spin mb-3" size={32} />
//             <div className="pc-processing-title">AI Processing in Progress</div>
//             <p className="pc-subtitle text-center mb-4">
//               This usually takes 10–15 seconds
//             </p>

//             <ProgressBar
//               className="pc-progress my-3"
//               now={(progressStep / 4) * 100}
//             />
//           </div>
//         )}
//       </div>
//     </Modal>
//   );
// }
import React, { useEffect, useRef, useState } from "react";
import { Modal, ProgressBar } from "react-bootstrap";
import { Camera, Loader2, Upload, X, NotepadText, FileText } from "lucide-react";
import toast from "react-hot-toast";
import "./productCreation.css";
import { SELLER_AI_PRODUCT_URL } from "apps/seller/constants";

type Step = "ai-upload" | "ai-preview" | "ai-processing";

interface Props {
  show: boolean;
  onHide: () => void;
  onSuccess?: (data: any) => void;
  setaitype?:any
}

const stepsHeader = ["File Upload", "Review & Save"];

export default function ProductAIUploadModal({ show, onHide, onSuccess,setaitype }: Props) {
  const [step, setStep] = useState<Step>("ai-upload");
  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [progressStep, setProgressStep] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [uploadType, setUploadType] = useState<"image" | "docs" | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const docsInputRef = useRef<HTMLInputElement | null>(null);

  const MAX_FILE_SIZE_MB = 5;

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

  // Create preview URL for both image and docs
  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setObjectUrl(null);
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

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>, type: "image" | "docs") => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!validateFileSize(f)) return;

    setUploadType(type);
    setFile(f);
    setStep("ai-preview");
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f && validateFileSize(f)) {
      const isImage = f.type.startsWith("image/");
      const type = isImage ? "image" : "docs";
      setUploadType(type);
      setFile(f);
      setStep("ai-preview");
    }
  };

  const removeFile = () => {
    setFile(null);
    setObjectUrl(null);
    setStep("ai-upload");
    setUploadType(null);
  };

  // ✅ Confirm & Proceed (handles both image and docs)
  const startProcessing = async () => {
    if (!file || !uploadType) return;

    setStep("ai-processing");
    setProgressStep(0);

    try {
      const formData = new FormData();
         uploadType === "image"?
      formData.append("images", file):
       formData.append("file", file)

      const endpoint =
        uploadType === "image"
          ? `${SELLER_AI_PRODUCT_URL}ai_autofill`
          : `${SELLER_AI_PRODUCT_URL}extract`;

      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });
      setaitype(uploadType)
      console.log("response",res)
      
      if (res.status===400) {
         setStep("ai-upload");
        toast.error("The uploaded image does not appear to be a product or packaged product. Please upload a valid product image.");
        return
      }
      else if (res.status===413){
         setStep("ai-upload");
              toast.error("Request Entity Too Large not more than 1mb");
              return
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
      toast.error(err.message || "Something went wrong while processing file");
      reset();
    }
  };

  const renderHeader = () => (
    <div className="pc-stepper mb-4">
      {stepsHeader.map((label, i) => {
        const currentIndex = step === "ai-upload" || step === "ai-preview" ? 0 : 1;
        const state = i < currentIndex ? "done" : i === currentIndex ? "active" : "idle";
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

  // ✅ Preview renderer for image/pdf/docs
  const renderPreview = () => {
    if (!file || !objectUrl) return null;

    const isImage = file.type.startsWith("image/");
    const isPDF = file.type === "application/pdf";
    const isDoc =
      file.type.includes("word") ||
      file.name.endsWith(".doc") ||
      file.name.endsWith(".docx");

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
          <div className="text-center py-5 border rounded bg-light">
            <FileText size={40} className="text-secondary mb-2" />
            <div className="fw-bold">{file.name}</div>
            <div className="text-muted small">(DOC/DOCX preview not supported)</div>
          </div>
        ) : null}

        <button
          className="pc-delete"
          type="button"
          aria-label="Remove file"
          onClick={removeFile}
        >
          <X size={16} />
        </button>
      </div>
    );
  };

  return (
    <Modal
      show={show}
      centered
      size="lg"
      contentClassName="pc-modal-content"
      dialogClassName="pc-modal-dialog"
      backdropClassName="pc-backdrop"
    >
      <div className="p-3 p-sm-4">
        {renderHeader()}

        {/* --- Upload UI --- */}
        {step === "ai-upload" && !stream && (
          <>
            <h5 className="text-center fw-bold mb-3">
              Capture or Upload Product Image / File
            </h5>
            <p className="pc-subtitle text-center mb-4">
              Upload product image or PDF/DOC file. AI will extract details automatically.
            </p>

            <div
              className="pc-upload-zone"
              onDrop={onDrop}
              onDragOver={(e) => e.preventDefault()}
              role="button"
              tabIndex={0}
            >
              <Upload className="pc-upload-icon" size={40} />
              <div className="pc-upload-title">Add Product (Image, PDF, DOCX)</div>
              <div className="pc-upload-hint">
                Drag and drop your file here or use buttons below
              </div>

              <div className="d-flex gap-2 mt-3 justify-content-center flex-wrap">
                <button
                  className="btn btn-dark mb-1"
                  onClick={() => {
                    setUploadType("image");
                    fileInputRef.current?.click();
                  }}
                >
                  <Upload className="me-2" size={18} />
                  Upload Image
                </button>

                <button className="btn btn-dark mb-1" onClick={startCamera}>
                  <Camera className="me-2" size={18} />
                  Take Photo
                </button>

                <button
                  className="btn btn-dark mb-1"
                  onClick={() => {
                    setUploadType("docs");
                    docsInputRef.current?.click();
                  }}
                >
                  <NotepadText className="me-2" size={18} />
                  Upload File (PDF/DOCX)
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => onPickFile(e, "image")}
              />

              <input
                ref={docsInputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                hidden
                onChange={(e) => onPickFile(e, "docs")}
              />
            </div>
          </>
        )}

        {/* --- Camera Capture UI --- */}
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

            <div className="d-flex justify-content-center gap-2 mt-3">
              <button className="btn btn-dark mb-1" onClick={capturePhoto}>
                <Camera className="me-2" size={18} />
                Capture
              </button>
              <button className="btn btn-outline-secondary mb-1" onClick={stopCamera}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* --- Preview UI (for both images and docs) --- */}
        {step === "ai-preview" && (
          <>
            <h5 className="text-center fw-bold mb-3">
              Review Uploaded {uploadType === "image" ? "Image" : "File"}
            </h5>
            <p className="pc-subtitle text-center mb-4">
              Review your {uploadType}. You can re-upload or confirm to proceed.
            </p>

            {renderPreview()}

            <div className="d-flex justify-content-center gap-2 mt-3">
              <button
                className="btn btn-dark mb-1"
                onClick={() => setStep("ai-upload")}
              >
                <Upload size={18} className="me-2" />
                Re-upload
              </button>

              <button className="btn btn-dark mb-1" onClick={startProcessing}>
                Confirm & Proceed
              </button>
            </div>
          </>
        )}

        {/* --- Processing UI --- */}
        {step === "ai-processing" && (
          <div className="pc-processing">
            <Loader2 className="pc-spin mb-3" size={32} />
            <div className="pc-processing-title">AI Processing in Progress</div>
            <p className="pc-subtitle text-center mb-4">
              This usually takes 10–15 seconds
            </p>

            <ProgressBar className="pc-progress my-3" now={(progressStep / 4) * 100} />
          </div>
        )}
      </div>
    </Modal>
  );
}
