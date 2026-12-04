import { useState } from "react";
import { RefreshCw, SquarePen, Loader2 } from "lucide-react";
import PopupModal from "./PopUp";
import CreatePost from "../../createPost/CreatePost.jsx";

const FeedHeader = ({ loading, handleRefreshFeed, user }) => {
  // ১. পপআপ খোলা বা বন্ধ রাখার স্টেট (শুরুতে false থাকবে)
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  return (
    <div className="flex justify-between items-center mb-4 bg-white/90  p-3 rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-lg font-bold text-gray-800">নিউজফিড</h2>
      <button
        onClick={() => setIsPostModalOpen(true)}
        disabled={loading}
        className="group flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 active:scale-95 disabled:bg-blue-400 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-sm"
      >
        {loading ? (
          /* লোডিং অবস্থায় বড় স্পিনার ও ফেড ইন-আউট টেক্সট */
          <div className="flex items-center gap-2.5 animate-fade-in-out">
            <Loader2 className="w-6 h-6 animate-spin text-white" />
            <span className="tracking-wide">Loading...</span>
          </div>
        ) : (
          /* স্বাভাবিক অবস্থায় আইকন ও টেক্সট */
          <div className="flex items-center gap-2 transition-transform duration-300 group-hover:scale-105">
            <SquarePen className="w-5 h-5 transition-transform duration-300 group-hover:-rotate-12" />
            <span>What's on your mind?</span>
          </div>
        )}
      </button>
      <PopupModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        title={`Create Post`}
      >
        <CreatePost
          currentUser={user}
          onSuccess={() => setIsPostModalOpen(false)}
        />
      </PopupModal>
      <button
        onClick={handleRefreshFeed}
        disabled={loading}
        className="group flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-pink-700 disabled:bg-blue-300 transition"
      >
        <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        <span>{loading ? "লোড হচ্ছে..." : "রিফ্রেশ"}</span>
      </button>
    </div>
  );
};

export default FeedHeader;
