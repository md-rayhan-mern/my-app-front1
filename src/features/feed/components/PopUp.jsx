import React, { useEffect } from "react";
import { X } from "lucide-react";
import CreatePostForm from "../../createPostForm/CreatePostForm.jsx";

const PopupModal = ({ isOpen, onClose, title, children }) => {
  // ১. একটিই useEffect থাকবে এবং তা সবসময় return-এর আগে বসবে
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden"; // পেছনের পেজ স্ক্রল লক করবে
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset"; // পপআপ বন্ধ হলে স্ক্রল চালু করবে
    };
  }, [isOpen, onClose]);

  // ২. সব হুক শেষ হওয়ার পর এই কন্ডিশনটি বসবে
  if (!isOpen) return null;

  return (
    <div
      /* ৩. সঠিকভাবে স্পেস দিয়ে pt-16 sm:pt-20 এবং items-start বসানো হয়েছে */
      className="fixed w-full h-full inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs pt-16 sm:pt-20 px-3 sm:px-4 overflow-auto"
      onClick={onClose}
    >
      {/* পপআপ বক্স */}
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col mb-8 animate-modal-pop transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* পপআপ হেডার ও ক্লোজ (X) বাটন */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
          <h2 className="text-base sm:text-lg font-bold text-gray-800">
            {title || "Create Post"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ৪. এখানে শুধু {children} থাকবে, প্যারেন্ট থেকে <CreatePostForm /> এখানে বসবে */}
        <div className="w-full h-auto p-1 sm:p-2">{children}</div>
      </div>
    </div>
  );
};

export default PopupModal;
