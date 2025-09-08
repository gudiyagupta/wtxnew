import React, { useRef, useState } from "react";
import { Modal, Button } from "react-bootstrap";

export default function CameraCaptureModal({ show, onHide, onCapture }: any) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, // rear camera if available
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      alert("Camera not accessible. Please allow camera permissions.");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);

    canvasRef.current.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "captured.jpg", { type: "image/jpeg" });
        onCapture(file); // pass file back to parent
        stopCamera();
        onHide();
      }
    }, "image/jpeg");
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
  };

  return (
    <Modal show={show} onHide={() => { stopCamera(); }} centered>
      <Modal.Header closeButton>
        <Modal.Title>Take a Photo</Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center">
        <video ref={videoRef} autoPlay playsInline style={{ width: "100%" }} />
        <canvas ref={canvasRef} style={{ display: "none" }} />
      </Modal.Body>
      <Modal.Footer>
        {!stream ? (
          <Button variant="dark" onClick={startCamera}>
            Start Camera
          </Button>
        ) : (
          <Button variant="success" onClick={capturePhoto}>
            Capture
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
