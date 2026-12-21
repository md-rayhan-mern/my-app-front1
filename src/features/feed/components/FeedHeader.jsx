import { useState } from "react";
import { RefreshCw, SquarePen, Loader2 } from "lucide-react";
import PopupModal from "./PopUp";
import CreatePost from "../../createPost/CreatePost.jsx";

const FeedHeader = ({ loading, handleRefreshFeed, user }) => {
  // ১. পপআপ খোলা বা বন্ধ রাখার স্টেট (শুরুতে false থাকবে)
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  return (
    <div className="flex justify-between items-center mb-4 bg-white/90  p-2.5 rounded-none md:rounded-xl shadow-sm border border-gray-200">
      <h2 className="sm:text-lg text-base font-bold text-gray-800 shrink-0">
        নিউজফিড
      </h2>
      {/* বাটনগুলোর গ্রুপ */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Create Post বাটন */}
        <button
          onClick={() => setIsPostModalOpen(true)}
          disabled={loading}
          className="group flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg sm:rounded-xl hover:bg-blue-700 active:scale-95 disabled:bg-blue-400 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-sm whitespace-nowrap"
        >
          {loading ? (
            /* লোডিং অবস্থায় বড় স্পিনার ও ফেড ইন-আউট টেক্সট */
            <div className="flex items-center gap-1.5 animate-fade-in-out">
              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin text-white" />
              <span className="hidden sm:inline">Loading...</span>
            </div>
          ) : (
            /* স্বাভাবিক অবস্থায় আইকন ও টেক্সট */
            <div className="flex items-center gap-1.5 transition-transform duration-300 group-hover:scale-105">
              <SquarePen className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:-rotate-12" />
              {/* মোবাইলে ছোট লেখা, বড় স্ক্রিনে পুরো লেখা */}
              <span className="sm:hidden">Post</span>
              <span className="hidden sm:inline">What's on your mind?</span>
            </div>
          )}
        </button>

        {/* Refresh বাটন */}
        <button
          onClick={handleRefreshFeed}
          disabled={loading}
          className="group flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg sm:rounded-xl hover:bg-pink-700 disabled:bg-blue-300 transition whitespace-nowrap"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {/* মোবাইলে লেখা হাইড থাকবে, শুধু আইকন দেখাবে */}
          <span className="hidden sm:inline">
            {loading ? "Loading..." : "Refresh"}
          </span>
        </button>
      </div>

      {/* পপআপ মোডাল */}
      <PopupModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        title={`Create Post`}
      >
        <CreatePost
          currentUser={user}
          onSuccess={() => setIsPostModalOpen(false)}
          isModal={true}
        />
      </PopupModal>
    </div>
  );
};

export default FeedHeader;
