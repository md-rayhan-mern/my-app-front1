import { useRef, useState } from "react";
import { Globe, Users, Lock } from "lucide-react";
import PostModel from "./PostModal";
import Like from "./Like";
import Comment from "./Comment";
import Share from "./Share";
import CommentSection from "./CommentSection";

const PostCard = ({ post, innerRef }) => {
  console.log(post);
  const commentInputRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // প্রাইভেসি অনুযায়ী আইকন রিটার্ন করার ছোট হেল্পার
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
  const hasMedia = validMedia.length > 0;
  // if (validMedia.length === 0) return null;

  return (
    <>
      <article
        ref={innerRef}
        className="bg-white/80 backdrop-blur-md rounded-none md:rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        {/* ১. পোস্টের হেডার (ইউজারের নাম, প্রোফাইল পিকচার ও সময়) */}
        <div className="flex items-center gap-3 p-3 sm:p-4">
          <img
            src={
              post.author?.profilePic &&
              post.author.profilePic !== "https://placeholder.com"
                ? post.author.profilePic
                : "/default-avatar.png"
            }
            alt={post.author?.name}
            className="w-10 h-10 rounded-full object-cover border"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/default-avatar.png";
            }}
          />
          <div className="flex-1 min-w-0">
            <h4 className="text-sm sm:text-base font-semibold text-gray-900 truncate">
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

        {/* ২. পোস্টের টেক্সট কন্টেন্ট (মিডিয়া না থাকলে মিনিমাম হাইট পাবে) */}
        {post.content && (
          <p
            onClick={() => setIsModalOpen(true)}
            className={`px-3 sm:px-4 pb-3 text-sm sm:text-base text-gray-800 whitespace-pre-line break-words cursor-pointer ${
              !hasMedia ? "min-h-[120px] flex items-center" : "pb-3"
            }`}
          >
            {post.content}
          </p>
        )}

        {/* ৩. মিডিয়া সেকশন (শুধুমাত্র বৈধ ছবি বা ভিডিও থাকলেই দেখাবে) */}
        {hasMedia && (
          <div
            className={`grid gap-1 bg-black ${
              validMedia.length > 1 ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            {validMedia.map((item, idx) => {
              const isVideo =
                item.type === "video" || item.url?.match(/\.(mp4|webm|ogg)$/i);

              return (
                <div
                  onClick={() => !isVideo && setIsModalOpen(true)}
                  key={idx}
                  className={`relative w-full overflow-hidden flex items-center justify-center bg-gray-900  ${
                    !isVideo ? "cursor-pointer" : ""
                  }`}
                >
                  {isVideo ? (
                    <video
                      src={item.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full max-h-[500px] object-contain"
                      onError={(e) => {
                        e.currentTarget.parentElement.style.display = "none";
                      }}
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt=""
                      loading="lazy"
                      className="w-full max-h-[550px] object-cover"
                      onError={(e) => {
                        e.currentTarget.parentElement.style.display = "none";
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ৪. লাইক, কমেন্ট ও শেয়ার বাটন (মোবাইল ফ্রেন্ডলি টাচ এরিয়া) */}
        <div className="flex items-center justify-around border-t border-gray-100 py-1.5 px-2 text-gray-600 text-xs sm:text-sm font-medium">
          {/* Like */}
          <Like post={post} />
          {/* Comment */}
          <Comment
            post={post}
            onFocusComment={() => commentInputRef.current?.focus()}
          />
          {/* Share */}
          <Share post={post} />
        </div>
        {/* ৫. প্রিভিউ কমেন্ট, রিপ্লাই ও ৬ ধরনের রিঅ্যাকশন সেকশন */}
        <CommentSection
          post={post}
          inputRef={commentInputRef}
          onOpenModal={() => setIsModalOpen(true)}
        />
      </article>
      {/* ফেসবুক স্টাইল পপআপ মডাল */}
      <PostModel
        postId={post._id}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default PostCard;
