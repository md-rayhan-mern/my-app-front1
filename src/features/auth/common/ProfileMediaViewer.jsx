import { useState, useEffect, useRef } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw, Download } from "lucide-react";

export const ProfileMediaViewer = ({
  isOpen,
  onClose,
  imageUrl,
  user,
  type = "profile",
}) => {
  const [scale, setScale] = useState(1);
  const [isClosing, setIsClosing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
      if (e.key === "+" || e.key === "=") handleZoomIn();
      if (e.key === "-") handleZoomOut();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden"; // ব্যাকগ্রাউন্ড স্ক্রল লক
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, scale]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    timerRef.current = setTimeout(() => {
      setIsClosing(false);
      setScale(1);
      onClose();
    }, 200);
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.35, 3));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.35, 1));
  const handleReset = () => setScale(1);

  if (!isOpen || !imageUrl) return null;

  return (
    <div
      onClick={handleClose}
      className={`fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md transition-opacity duration-200 select-none ${
        isClosing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Top Header Bar (Facebook Style) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gradient-to-b from-black/90 via-black/50 to-transparent z-20"
      >
        {/* Left: User Info */}
        <div className="flex items-center gap-3">
          <img
            src={user?.profilePic || "/default-avatar.png"}
            alt={user?.name}
            className="w-9 h-9 rounded-full object-cover border border-white/20"
          />
          <div>
            <h4 className="text-white font-semibold text-sm leading-tight">
              {user?.name || "User"}
            </h4>
            <p className="text-gray-400 text-xs">
              {type === "profile" ? "Profile Picture" : "Cover Photo"}
            </p>
          </div>
        </div>

        {/* Right: Zoom & Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={scale <= 1}
            title="Zoom Out (-)"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <span className="text-xs font-medium text-gray-300 min-w-[44px] text-center hidden sm:inline">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={scale >= 3}
            title="Zoom In (+)"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {scale > 1 && (
            <button
              type="button"
              onClick={handleReset}
              title="Reset Zoom"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <div className="w-px h-5 bg-white/20 mx-1" />

          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open original"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <Download className="w-4 h-4 sm:w-5 sm:h-5" />
          </a>

          <button
            type="button"
            onClick={handleClose}
            title="Close (Esc)"
            className="p-2 rounded-full bg-white/15 hover:bg-red-500/80 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div
        onDoubleClick={() => setScale((prev) => (prev === 1 ? 2 : 1))}
        className={`flex-1 flex items-center justify-center overflow-hidden p-4 ${
          isClosing ? "animate-modal-close" : "animate-modal-pop"
        }`}
      >
        <img
          src={imageUrl}
          alt={type}
          onClick={(e) => e.stopPropagation()}
          style={{ transform: `scale(${scale})` }}
          className="max-w-full max-h-[82vh] object-contain rounded-md shadow-2xl transition-transform duration-200 ease-out cursor-zoom-in"
        />
      </div>
    </div>
  );
};
