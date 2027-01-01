import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Globe, Users, Lock } from "lucide-react";
import { fetchComments } from "../commentSlice";
import Like from "./Like";
import Comment from "./Comment";
import Share from "./Share";
import CommentSection from "./CommentSection";

const PostModal = ({ postId, isOpen, onClose }) => {
  const dispatch = useDispatch();
  const modalInputRef = useRef(null);
  const [isClosing, setIsClosing] = useState(false);

  // Redux স্টোর থেকে লেটেস্ট পোস্টটি নেওয়া (যাতে লাইক/কমেন্ট সাথে সাথে সিঙ্ক থাকে)
  const post = useSelector((state) =>
    state.posts.items.find((p) => p._id === postId),
  );
  const postCommentGroup = useSelector(
    (state) => state.comments.byPost[postId],
  );
  // স্মুথ ক্লোজ হ্যান্ডলার ফাংশন (আগে অ্যানিমেশন চলবে, তারপর মডাল বন্ধ হবে)
  const handleSmoothClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200); // আপনার fade-out CSS-এর duration যদি 300ms হয়, তবে এখানে 300 দিন
  };
  // মডাল ওপেন হলে সব কমেন্ট লোড করা এবং ব্যাকগ্রাউন্ড স্ক্রল বন্ধ রাখা
  useEffect(() => {
    if (!isOpen || !postId) return;

    document.body.style.overflow = "hidden";

    if (!postCommentGroup?.isExpanded) {
      dispatch(
        fetchComments({
          postId,
          parentCommentId: null,
          page: 1,
          limit: 10,
        }),
      );
    }

    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleSmoothClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, postId, dispatch, postCommentGroup?.isExpanded, onClose]);

  if (!isOpen || !post) return null;

  const renderPrivacyIcon = (privacy) => {
    if (privacy === "public") return <Globe className="w-3.5 h-3.5" />;
    if (privacy === "only_me") return <Lock className="w-3.5 h-3.5" />;
    return <Users className="w-3.5 h-3.5" />;
  };

  const validMedia =
    post.media?.filter(
      (item) =>
        item?.url &&
        item.url.trim() !== "" &&
        item.url !== "https://unsplash.com" &&
        item.url !== "https://placeholder.com",
    ) || [];

  return (
    <div
      onClick={handleSmoothClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4"
    >
      {/* মডাল কার্ড (মোবাইলে ফুল স্ক্রিন, ডেস্কটপে মাঝখানে সুন্দর বক্স) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden ${
          isClosing ? "animate-modal-close" : "animate-modal-pop"
        }`}
      >
        {/* ১. ফিক্সড টপ হেডার (পোস্টদাতার নাম ও ক্লোজ বাটন) */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="w-8" /> {/* টাইটেল মাঝখানে রাখার জন্য ব্যালেন্স */}
          <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">
            {post.author?.name || "User"}&apos;s Post
          </h3>
          <button
            type="button"
            onClick={handleSmoothClose}
            className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ২. স্ক্রলেবল বডি (পোস্ট কন্টেন্ট, মিডিয়া এবং সব কমেন্ট ও রিপ্লাই) */}
        <div className="flex-1 overflow-y-auto">
          {/* পোস্টদাতার তথ্য */}
          <div className="flex items-center gap-3 p-4">
            <img
              src={
                post.author?.profilePic &&
                post.author.profilePic !== "https://placeholder.com"
                  ? post.author.profilePic
                  : "/default-avatar.png"
              }
              alt={post.author?.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/default-avatar.png";
              }}
              className="w-10 h-10 rounded-full object-cover border"
            />
            <div>
              <h4 className="text-sm sm:text-base font-semibold text-gray-900">
                {post.author?.name || "Unknown User"}
              </h4>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <span>
                  {new Date(post.createdAt).toLocaleDateString("bn-BD", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 capitalize">
                  {renderPrivacyIcon(post.privacy)}
                  {post.privacy === "only_me" ? "Only me" : post.privacy}
                </span>
              </div>
            </div>
          </div>

          {/* পোস্টের লেখা */}
          {post.content && (
            <p className="px-4 pb-3 text-sm sm:text-base text-gray-800 whitespace-pre-line break-words">
              {post.content}
            </p>
          )}

          {/* পোস্টের ছবি বা ভিডিও */}
          {validMedia.length > 0 && (
            <div
              className={`grid gap-1 bg-black ${
                validMedia.length > 1 ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {validMedia.map((item, idx) => {
                const isVideo =
                  item.type === "video" ||
                  item.url?.match(/\.(mp4|webm|ogg)$/i);
                return (
                  <div
                    key={idx}
                    className="relative w-full flex items-center justify-center bg-gray-900"
                  >
                    {isVideo ? (
                      <video
                        src={item.url}
                        controls
                        playsInline
                        className="w-full max-h-[450px] object-contain"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt=""
                        className="w-full max-h-[500px] object-contain"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* লাইক, কমেন্ট ও শেয়ার অ্যাকশন বার */}
          <div className="flex items-center justify-around border-y border-gray-100 py-1.5 px-2 text-gray-600 text-xs sm:text-sm font-medium bg-white">
            <Like post={post} />
            <Comment
              post={post}
              onFocusComment={() => modalInputRef.current?.focus()}
            />
            <Share post={post} />
          </div>

          {/* সম্পূর্ণ কমেন্ট ও রিপ্লাই সেকশন */}
          <CommentSection post={post} inputRef={modalInputRef} />
        </div>
      </div>
    </div>
  );
};

export default PostModal;
