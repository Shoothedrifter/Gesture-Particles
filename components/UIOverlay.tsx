import React from 'react';
import { ShapeType } from '../types';

interface UIOverlayProps {
  currentShape: ShapeType;
  setShape: (s: ShapeType) => void;
  currentColor: string;
  setColor: (c: string) => void;
  gestureValue: number;
  isTracking: boolean;
  isCameraOn: boolean;
  toggleCamera: () => void;
}

const COLORS = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#ffffff', // White
];

export const UIOverlay: React.FC<UIOverlayProps> = ({
  currentShape,
  setShape,
  currentColor,
  setColor,
  gestureValue,
  isTracking,
  isCameraOn,
  toggleCamera
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header / Status */}
      <div className="flex justify-between items-start pointer-events-auto w-full">
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
            Gesture Particles
          </h1>
          <div className="flex items-center mt-2 space-x-2">
            <div className={`w-3 h-3 rounded-full ${isTracking ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-xs text-gray-400 font-mono">
              {isCameraOn ? (isTracking ? 'CAMERA ACTIVE' : 'INITIALIZING...') : 'CAMERA PAUSED'}
            </span>
          </div>
          <div className="mt-1 text-xs text-gray-500">
            Gesture Force: {(gestureValue * 100).toFixed(0)}%
          </div>
          {/* Force bar */}
          <div className="w-32 h-1 bg-gray-800 mt-1 rounded overflow-hidden">
             <div 
               className="h-full bg-cyan-500 transition-all duration-75 ease-out"
               style={{ width: `${Math.min(gestureValue * 100, 100)}%` }}
             ></div>
          </div>
        </div>

        {/* Camera Toggle Button */}
        <button
          onClick={toggleCamera}
          className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all duration-300 ${
            isCameraOn 
              ? 'bg-red-500/20 border-red-500/50 text-red-200 hover:bg-red-500/30' 
              : 'bg-green-500/20 border-green-500/50 text-green-200 hover:bg-green-500/30'
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${isCameraOn ? 'bg-red-500' : 'bg-green-500'}`} />
          <span className="text-xs font-semibold uppercase tracking-wider">
            {isCameraOn ? 'Stop Camera' : 'Start Camera'}
          </span>
        </button>
      </div>

      {/* Controls Container */}
      <div className="flex flex-col gap-6 pointer-events-auto md:flex-row md:items-end md:justify-between w-full">
        
        {/* Shape Selector */}
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10">
          <label className="text-xs font-semibold text-gray-400 mb-3 block uppercase tracking-wider">Shape</label>
          <div className="flex flex-wrap gap-2 max-w-sm">
            {Object.values(ShapeType).map((shape) => (
              <button
                key={shape}
                onClick={() => setShape(shape)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                  currentShape === shape
                    ? 'bg-white/10 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                    : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                {shape}
              </button>
            ))}
          </div>
        </div>

        {/* Color Selector */}
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10">
          <label className="text-xs font-semibold text-gray-400 mb-3 block uppercase tracking-wider">Color</label>
          <div className="flex gap-3">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full transition-transform hover:scale-110 focus:outline-none ring-2 ring-offset-2 ring-offset-black ${
                  currentColor === c ? 'ring-white scale-110' : 'ring-transparent opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
            <input 
              type="color" 
              value={currentColor} 
              onChange={(e) => setColor(e.target.value)}
              className="w-8 h-8 rounded-full overflow-hidden border-0 p-0 bg-transparent cursor-pointer opacity-70 hover:opacity-100"
            />
          </div>
        </div>

      </div>
    </div>
  );
};