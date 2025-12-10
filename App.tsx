import React, { useEffect, useRef, useState } from 'react';
import { ParticleScene } from './components/ParticleScene';
import { UIOverlay } from './components/UIOverlay';
import { ShapeType } from './types';
import { initializeHandDetection } from './services/vision';
import { HandLandmarker } from '@mediapipe/tasks-vision';

const App: React.FC = () => {
  const [shape, setShape] = useState<ShapeType>(ShapeType.HEART);
  const [color, setColor] = useState<string>('#ec4899'); // Default pink
  const [isTracking, setIsTracking] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [gestureValue, setGestureValue] = useState(0); // 0 to 1

  const videoRef = useRef<HTMLVideoElement>(document.createElement('video'));
  const requestRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);

  useEffect(() => {
    let handLandmarker: HandLandmarker | null = null;
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      // If camera is disabled by user, don't start
      if (!isCameraOn) return;

      try {
        handLandmarker = await initializeHandDetection();
        
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: 640,
            height: 480,
            frameRate: { ideal: 30 }
          }
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsTracking(true);
          predict();
        }
      } catch (err) {
        console.error("Camera/Tracking Error:", err);
        // If error occurs, turn switch off so user can try again
        setIsCameraOn(false); 
        alert("Camera access denied or MediaPipe failed to load. Please allow camera access.");
      }
    };

    const predict = () => {
      // Stop loop if camera is off
      if (!isCameraOn) return;

      if (videoRef.current && handLandmarker) {
        const video = videoRef.current;
        const nowInMs = Date.now();

        if (video.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = video.currentTime;
          
          const results = handLandmarker.detectForVideo(video, nowInMs);
          
          let newGestureVal = 0;

          // Advanced Gesture Logic: Finger Extension Ratio
          // We calculate the average distance of fingertips to wrist, 
          // normalized by the hand size (Wrist to Middle Knuckle).
          
          if (results.landmarks && results.landmarks.length > 0) {
            let totalOpenness = 0;

            for (const hand of results.landmarks) {
              const wrist = hand[0];
              const middleMcp = hand[9]; // Middle Finger Knuckle (stable reference)

              // 1. Calculate Hand Scale (Wrist to Middle Knuckle)
              // This makes the logic depth-invariant (works close or far)
              const dx_scale = wrist.x - middleMcp.x;
              const dy_scale = wrist.y - middleMcp.y;
              const handScale = Math.sqrt(dx_scale * dx_scale + dy_scale * dy_scale) || 0.1;

              // 2. Calculate Average Tip Distance from Wrist
              // Indices: 8 (Index), 12 (Middle), 16 (Ring), 20 (Pinky)
              const tips = [8, 12, 16, 20]; 
              let totalTipDist = 0;

              for (const tipIdx of tips) {
                const tip = hand[tipIdx];
                const dx = tip.x - wrist.x;
                const dy = tip.y - wrist.y;
                totalTipDist += Math.sqrt(dx * dx + dy * dy);
              }
              const avgTipDist = totalTipDist / 4;

              // 3. Ratio determines Open vs Closed
              // Fist: Tips are close to wrist (Ratio ~ 0.8 - 1.2)
              // Open: Tips are far extended (Ratio ~ 2.2 - 2.8)
              const ratio = avgTipDist / handScale;

              // Map Ratio to 0-1 range
              // We set threshold: Below 1.3 is completely closed (0), Above 2.4 is fully open (1)
              const minOpen = 1.3;
              const maxOpen = 2.4;
              const openness = Math.max(0, Math.min(1, (ratio - minOpen) / (maxOpen - minOpen)));
              
              totalOpenness += openness;
            }

            // If multiple hands, average the openness
            newGestureVal = totalOpenness / results.landmarks.length;
          }

          // Apply state update with smoothing
          // Increased factor 0.1 -> 0.3 for Snappy/Immediate response
          setGestureValue(prev => prev + (newGestureVal - prev) * 0.3);
        }
      }
      requestRef.current = requestAnimationFrame(predict);
    };

    if (isCameraOn) {
      startCamera();
    } else {
      // If camera is off, ensure tracking state is false
      setIsTracking(false);
      setGestureValue(0); // Reset particles to calm state
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      // We don't close handLandmarker here to avoid reloading the model on every toggle
      // but in a larger app we might want to.
    };
  }, [isCameraOn]); // Re-run effect when switch toggles

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* 3D Scene */}
      <ParticleScene 
        shape={shape} 
        color={color} 
        gestureValue={gestureValue}
      />

      {/* UI Overlay */}
      <UIOverlay 
        currentShape={shape} 
        setShape={setShape}
        currentColor={color} 
        setColor={setColor}
        gestureValue={gestureValue}
        isTracking={isTracking}
        isCameraOn={isCameraOn}
        toggleCamera={() => setIsCameraOn(!isCameraOn)}
      />
      
      {/* Hidden Video Element for MediaPipe */}
      <video 
        ref={videoRef} 
        className="hidden absolute bottom-0 right-0 w-32 h-24 object-cover opacity-50 pointer-events-none" 
        playsInline 
        muted 
      />
    </div>
  );
};

export default App;