import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { Send, Loader2, CornerDownRight, ChevronUp } from "lucide-react";
import {
  fetchComments,
  addComment,
  seedPreviewComments,
} from "../commentSlice";
import CommentReactionButton from "./CommentReactionButton";

const CommentSection = ({ post, inputRef, onOpenModal }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isAuthenticated, token } = useSelector((state) => state.auth);
  const { byPost, repliesByComment, submittingKey } = useSelector(
    (state) => state.comments,
  );
  //console.log(byPost);
  // console.log(repliesByComment);
  // console.log(submittingKey);

  const [commentText, setCommentText] = useState("");
  // রিপ্লাই স্টেট: { mainCommentId: মূল কমেন্টের ID, replyToName: যাকে রিপ্লাই দিচ্ছেন তার নাম }
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  // ================= নতুন যোগ করুন: কমেন্ট ও রিপ্লাই লুকানোর (Unreveal) স্টেট =================
  const [isCommentsCollapsed, setIsCommentsCollapsed] = useState(false);
  const [collapsedReplies, setCollapsedReplies] = useState({}); // { [commentId]: true/false }

  const postCommentGroup = byPost[post._id];
  const rawCommentsList =
    postCommentGroup?.items?.length > 0
      ? postCommentGroup.items
      : post.latestComments || [];

  // যদি ইউজার "Hide comments" (Unreveal) করে থাকেন, তবে শুধু প্রথম ২টি প্রিভিউ কমেন্ট দেখাবে
  const commentsList = isCommentsCollapsed
    ? rawCommentsList.slice(0, 2)
    : rawCommentsList;

  // console.log(commentsList);
  const isCommentsLoading = postCommentGroup?.loading || false;
  const isExpanded = Boolean(
    postCommentGroup?.isExpanded && !isCommentsCollapsed,
  );
  const hasMoreComments = isExpanded
    ? postCommentGroup?.hasMore
    : (post.commentsCount || 0) > commentsList.length;

  // পোস্টের প্রিভিউ কমেন্টগুলো প্রথমবার স্লাইসে সিঙ্ক করা
  useEffect(() => {
    if (post._id && post.latestComments?.length > 0) {
      dispatch(
        seedPreviewComments({
          postId: post._id,
          comments: post.latestComments,
        }),
      );
    }
  }, [dispatch, post._id, post.latestComments]);

  // মূল কমেন্ট সাবমিট করা
  const handleAddMainComment = async (e) => {
    e.preventDefault();
    const cleanText = commentText.trim();
    if (!cleanText) return;

    if (!isAuthenticated || !token) {
      navigate("/login");
      return;
    }

    try {
      // ১. সার্ভার রেসপন্স আসা পর্যন্ত অপেক্ষা করবে (এই সময়ে লোডিং স্পিনার ঘুরবে)
      await dispatch(
        addComment({
          postId: post._id,
          content: cleanText,
          parentCommentId: null,
        }),
      ).unwrap();

      // ২. শুধুমাত্র সফল হলেই ইনপুট খালি হবে ও কমেন্ট সেকশন ওপেন থাকবে
      setCommentText("");
      setIsCommentsCollapsed(false);
    } catch (err) {
      // ৩. API ফেইল করলে লেখাটি ইনপুট বক্সেই থেকে যাবে
      toast.error(
        typeof err === "string" ? err : err?.message || "কমেন্ট যোগ করা যায়নি!",
      );
    }
  };

  // রিপ্লাই বাটনে ক্লিক করলে (মূল কমেন্ট বা রিপ্লাইয়ের রিপ্লাই—দুটোর জন্যই কাজ করবে)
  const handleStartReply = (mainCommentId, targetAuthorName, isNestedReply) => {
    if (!isAuthenticated || !token) {
      navigate("/login");
      return;
    }

    setReplyingTo({ mainCommentId, replyToName: targetAuthorName });
    // রিপ্লাইয়ের ভেতরে রিপ্লাই হলে অটোমেটিক @Name বসিয়ে দেবে
    setReplyText(isNestedReply ? `@${targetAuthorName} ` : "");

    // যদি ওই কমেন্টের রিপ্লাইগুলো আগে লোড না হয়ে থাকে তবে লোড করে নেওয়া
    if (!repliesByComment[mainCommentId]) {
      dispatch(
        fetchComments({
          postId: post._id,
          parentCommentId: mainCommentId,
          page: 1,
          limit: 10,
        }),
      );
    }
  };

  // রিপ্লাই সাবমিট করা (সবসময় মূল কমেন্টের parentCommentId-তেই যাবে)
  const handleAddReply = async (e) => {
    e.preventDefault();
    const cleanText = replyText.trim();
    if (!cleanText || !replyingTo) return;

    try {
      // ১. সার্ভার রেসপন্স আসা পর্যন্ত অপেক্ষা করবে (এই সময়ে আপনার লোডিং স্পিনার ঘুরবে)
      await dispatch(
        addComment({
          postId: post._id,
          content: cleanText,
          parentCommentId: replyingTo.mainCommentId,
        }),
      ).unwrap();

      // ২. শুধুমাত্র সফল হলেই ইনপুট খালি হবে ও রিপ্লাই বক্স বন্ধ হবে
      setReplyText("");
      setReplyingTo(null);
      setCollapsedReplies((prev) => ({
        ...prev,
        [replyingTo.mainCommentId]: false,
      }));
    } catch (err) {
      // ৩. API এরর দিলে লেখাটি ইনপুট বক্সেই থেকে যাবে, ইউজার আবার চেষ্টা করতে পারবে
      toast.error(
        typeof err === "string" ? err : err?.message || "রিপ্লাই পাঠানো যায়নি!",
      );
    }
  };

  // আরো কমেন্ট লোড করা ("View more comments")
  const handleLoadMoreComments = () => {
    // যদি আগে লোড করা থাকে কিন্তু ইউজার হাইড (Unreveal) করে রাখেন, তবে নতুন API কল ছাড়াই আবার দেখাবে
    if (isCommentsCollapsed && rawCommentsList.length > 2) {
      setIsCommentsCollapsed(false);
      return;
    }
    const nextPage = isExpanded ? (postCommentGroup?.page || 1) + 1 : 1;
    dispatch(
      fetchComments({
        postId: post._id,
        parentCommentId: null,
        page: nextPage,
        limit: 10,
      }),
    );
  };

  // নির্দিষ্ট কমেন্টের রিপ্লাই লোড করা ("View X replies")
  const handleLoadReplies = (mainCommentId) => {
    // যদি রিপ্লাই আগে লোড করা থাকে এবং হাইড করা অবস্থায় থাকে, তবে আবার রিভিল করবে
    if (collapsedReplies[mainCommentId]) {
      setCollapsedReplies((prev) => ({ ...prev, [mainCommentId]: false }));
      return;
    }

    const existingGroup = repliesByComment[mainCommentId];
    const nextPage = existingGroup ? existingGroup.page + 1 : 1;
    dispatch(
      fetchComments({
        postId: post._id,
        parentCommentId: mainCommentId,
        page: nextPage,
        limit: 10,
      }),
    );
  };

  // কমেন্ট বা রিপ্লাইয়ের একক কার্ড রেন্ডার হেল্পার
  const renderCommentItem = (item, mainCommentId, isReply = false) => (
    <div key={item._id} className="animate-modal-pop flex items-start gap-2">
      <div className="relative flex-shrink-0">
        <img
          src={item.author?.profilePic || "/default-avatar.png"}
          alt={item.author?.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/default-avatar.png";
          }}
          className={`${
            isReply ? "w-6 h-6" : "w-8 h-8"
          } rounded-full object-cover border border-gray-200`}
        />
        {item.author?.isOnline && (
          <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 border border-white rounded-full"></span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        {/* কমেন্ট বাবল */}
        <div className="inline-block max-w-full bg-gray-100 rounded-2xl px-3 py-1.5">
          <p className="text-xs font-semibold text-gray-900">
            {item.author?.name || "Unknown User"}
          </p>
          <p className="text-xs sm:text-sm text-gray-800 whitespace-pre-line break-words">
            {item.content}
          </p>
        </div>

        {/* অ্যাকশন রো: Like (6 Reactions), Reply, Time */}
        <div className="flex items-center gap-3 mt-0.5 ml-2">
          <CommentReactionButton comment={item} />

          <button
            type="button"
            onClick={() =>
              handleStartReply(
                mainCommentId,
                item.author?.name || "User",
                isReply,
              )
            }
            className="text-xs font-semibold text-gray-500 hover:underline cursor-pointer"
          >
            Reply
          </button>

          <span className="text-[11px] text-gray-400">
            {new Date(item.createdAt).toLocaleTimeString("bn-BD", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="border-t border-gray-100 px-3 sm:px-4 py-2.5 bg-gray-50/40 space-y-3">
      {/* ১. "View more comments" বাটন */}
      {hasMoreComments && (
        <button
          type="button"
          onClick={() => {
            // নিউজফিড কার্ড থেকে ক্লিক করলে মডাল খুলবে, আর মডালের ভেতর থেকে ক্লিক করলে পরের পেজ লোড হবে
            if (onOpenModal) {
              onOpenModal();
            } else {
              handleLoadMoreComments();
            }
          }}
          disabled={isCommentsLoading}
          className="text-xs font-semibold text-gray-600 hover:text-gray-900 hover:underline flex items-center gap-1.5"
        >
          {isCommentsLoading && (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          )}
          <span>
            {isExpanded
              ? "Load more comments"
              : `View all ${post.commentsCount} comments`}
          </span>
        </button>
      )}

      {/* ২. মূল কমেন্ট ও রিপ্লাই লিস্ট */}
      {commentsList.length > 0 && (
        <div className="space-y-2.5">
          {commentsList.map((comment) => {
            const replyGroup = repliesByComment[comment._id];
            const isReplyCollapsed = Boolean(collapsedReplies[comment._id]);

            // রিপ্লাই হাইড করা থাকলে খালি অ্যারে নেবে, নাহলে লোড হওয়া রিপ্লাই দেখাবে
            const loadedReplies = isReplyCollapsed
              ? []
              : (replyGroup?.items || []).filter(
                  (r) => r.parentCommentId === comment._id,
                );

            const remainingReplies =
              (comment.repliesCount || 0) - loadedReplies.length;

            return (
              <div key={comment._id} className="space-y-1.5">
                {/* মূল কমেন্ট */}
                {renderCommentItem(comment, comment._id, false)}

                {/* নেস্টেড রিপ্লাই সেকশন (বাম দিকে সামান্য ইন্ডেন্ট করা) */}
                <div className="ml-8 sm:ml-10 space-y-2">
                  {/* "View X replies" বাটন */}
                  {remainingReplies > 0 && (
                    <button
                      type="button"
                      onClick={() => handleLoadReplies(comment._id)}
                      disabled={replyGroup?.loading}
                      className="text-xs font-semibold text-gray-600 hover:text-gray-900 hover:underline flex items-center gap-1"
                    >
                      {replyGroup?.loading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <CornerDownRight className="w-3.5 h-3.5" />
                      )}
                      <span>
                        View {remainingReplies}{" "}
                        {remainingReplies === 1 ? "reply" : "replies"}
                      </span>
                    </button>
                  )}

                  {/* লোড হওয়া রিপ্লাইগুলো */}
                  {loadedReplies.map((reply) =>
                    renderCommentItem(reply, comment._id, true),
                  )}

                  {/*রিপ্লাই লুকানোর বাটন (Hide replies)*/}
                  {loadedReplies.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedReplies((prev) => ({
                          ...prev,
                          [comment._id]: true,
                        }))
                      }
                      className="text-xs font-semibold text-gray-500 hover:text-gray-800 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Hide replies</span>
                    </button>
                  )}

                  {/* নির্দিষ্ট এই কমেন্টে রিপ্লাই দেওয়ার ইনপুট বক্স */}
                  {replyingTo?.mainCommentId === comment._id && (
                    <form
                      onSubmit={handleAddReply}
                      className="flex items-center gap-2 pt-1"
                    >
                      <img
                        src={user?.profilePic || "/default-avatar.png"}
                        alt={user?.name}
                        className="w-6 h-6 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3 py-1">
                        <input
                          type="text"
                          autoFocus
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Reply to ${replyingTo.replyToName}...`}
                          className="w-full bg-transparent text-xs focus:outline-none text-gray-800"
                        />
                        <button
                          type="submit"
                          disabled={
                            !replyText.trim() || submittingKey === comment._id
                          }
                          className="text-blue-600 disabled:text-gray-400 ml-1.5"
                        >
                          {submittingKey === comment._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="text-[11px] text-gray-500 hover:underline"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
          {/* নতুন বাটন: অতিরিক্ত মূল কমেন্ট লুকানোর বাটন (Hide comments)*/}
          {isExpanded && rawCommentsList.length > 2 && (
            <button
              type="button"
              onClick={() => setIsCommentsCollapsed(true)}
              className="text-xs font-semibold text-gray-500 hover:text-gray-800 hover:underline flex items-center gap-1 pt-1 cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Hide comments</span>
            </button>
          )}
        </div>
      )}

      {/* ৩. পোস্টে নতুন মূল কমেন্ট লেখার ইনপুট বক্স */}
      <form
        onSubmit={handleAddMainComment}
        className="flex items-center gap-2 pt-1"
      >
        <img
          src={user?.profilePic || "/default-avatar.png"}
          alt={user?.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/default-avatar.png";
          }}
          className="w-8 h-8 rounded-full object-cover border border-gray-200 flex-shrink-0"
        />

        <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3.5 py-1.5">
          <input
            ref={inputRef}
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
            className="w-full bg-transparent text-xs sm:text-sm focus:outline-none text-gray-800 placeholder-gray-500"
          />
          <button
            type="submit"
            disabled={!commentText.trim() || submittingKey === post._id}
            className="text-blue-600 hover:text-blue-700 disabled:text-gray-400 ml-2 transition-colors"
            title="Post comment"
          >
            {submittingKey === post._id ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CommentSection;
