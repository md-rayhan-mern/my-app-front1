import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { toggleReaction } from "../../reactions/reactionSlice";

const REACTIONS = [
  { type: "like", label: "Like", emoji: "👍", color: "text-blue-600" },
  { type: "love", label: "Love", emoji: "❤️", color: "text-red-500" },
  { type: "haha", label: "Haha", emoji: "😂", color: "text-yellow-500" },
  { type: "wow", label: "Wow", emoji: "😮", color: "text-yellow-500" },
  { type: "sad", label: "Sad", emoji: "😢", color: "text-yellow-600" },
  { type: "angry", label: "Angry", emoji: "😡", color: "text-orange-600" },
];

const CommentReactionButton = ({ comment }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, token } = useSelector((state) => state.auth);

  const [currentReaction, setCurrentReaction] = useState(
    comment?.userReaction || null,
  );
  const [counts, setCounts] = useState(comment?.reactionCounts || {});
  const [showPicker, setShowPicker] = useState(false);

  const hoverTimeoutRef = useRef(null);
  const longPressTimeoutRef = useRef(null);

  useEffect(() => {
    setCurrentReaction(comment?.userReaction || null);
    setCounts(comment?.reactionCounts || {});
  }, [comment?.userReaction, comment?.reactionCounts]);

  const handleMouseEnter = () => {
    clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => setShowPicker(true), 250);
  };

  const handleMouseLeave = () => {
    clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => setShowPicker(false), 300);
  };

  const handleTouchStart = () => {
    longPressTimeoutRef.current = setTimeout(() => setShowPicker(true), 400);
  };

  const handleTouchEnd = () => {
    clearTimeout(longPressTimeoutRef.current);
  };

  const handleSelectReaction = (selectedType) => {
    setShowPicker(false);
    if (!isAuthenticated || !token) {
      navigate("/login");
      return;
    }

    const prevReaction = currentReaction;
    const updatedCounts = { ...counts };

    if (prevReaction === selectedType) {
      setCurrentReaction(null);
      updatedCounts[selectedType] = Math.max(
        0,
        (updatedCounts[selectedType] || 0) - 1,
      );
      updatedCounts.total = Math.max(0, (updatedCounts.total || 0) - 1);
    } else {
      setCurrentReaction(selectedType);
      updatedCounts[selectedType] = (updatedCounts[selectedType] || 0) + 1;
      if (prevReaction) {
        updatedCounts[prevReaction] = Math.max(
          0,
          (updatedCounts[prevReaction] || 0) - 1,
        );
      } else {
        updatedCounts.total = (updatedCounts.total || 0) + 1;
      }
    }
    setCounts(updatedCounts);

    dispatch(
      toggleReaction({
        targetId: comment._id,
        targetType: "Comment",
        type: selectedType,
      }),
    );
  };

  const handleMainClick = () => {
    if (currentReaction) {
      handleSelectReaction(currentReaction);
    } else {
      handleSelectReaction("like");
    }
  };

  const activeReactionObj = REACTIONS.find((r) => r.type === currentReaction);
  const activeReactions = REACTIONS.filter((r) => (counts[r.type] || 0) > 0);
  const realTotal = activeReactions.reduce(
    (sum, r) => sum + (counts[r.type] || 0),
    0,
  );

  return (
    <div
      className="relative inline-flex items-center gap-2"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ভাসমান ৬টি রিঅ্যাকশন পিকার */}
      {showPicker && (
        <div
          onMouseEnter={() => clearTimeout(hoverTimeoutRef.current)}
          className="absolute bottom-full left-0 mb-1.5 z-50 flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-full shadow-xl border border-gray-200"
        >
          {REACTIONS.map((reaction) => (
            <button
              key={reaction.type}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectReaction(reaction.type);
              }}
              title={reaction.label}
              className="text-xl sm:text-2xl hover:scale-125 active:scale-110 transition-transform duration-150 cursor-pointer select-none"
            >
              {reaction.emoji}
            </button>
          ))}
        </div>
      )}

      {/* মূল Like / Reaction টেক্সট বাটন */}
      <button
        type="button"
        onClick={handleMainClick}
        className={`text-xs font-semibold hover:underline cursor-pointer select-none ${
          activeReactionObj ? activeReactionObj.color : "text-gray-500"
        }`}
      >
        {activeReactionObj ? activeReactionObj.label : "Like"}
      </button>

      {/* কমেন্টে পড়া রিঅ্যাকশন ব্যাজ ও হোভার ডিটেইলস */}
      {realTotal > 0 && (
        <div className="relative group/comment-counts inline-flex items-center gap-1 bg-white border border-gray-200 shadow-xs px-1.5 py-0.5 rounded-full text-[11px] text-gray-700 cursor-default">
          <span className="flex -space-x-1">
            {activeReactions.slice(0, 3).map((r) => (
              <span key={r.type}>{r.emoji}</span>
            ))}
          </span>
          <span className="font-semibold">{realTotal}</span>

          {/* হোভার করলে কোন রিঅ্যাক্ট কয়টি পড়েছে তার পপআপ */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover/comment-counts:flex flex-col gap-1 bg-gray-900/95 text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-xl z-50 min-w-[110px] pointer-events-none">
            {activeReactions.map((r) => (
              <div
                key={r.type}
                className="flex items-center justify-between gap-2.5"
              >
                <span className="flex items-center gap-1">
                  <span>{r.emoji}</span>
                  <span>{r.label}</span>
                </span>
                <span className="font-bold text-gray-200">
                  {counts[r.type]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentReactionButton;
