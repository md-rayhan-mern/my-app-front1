import { useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchNewsFeed } from "./feedSlice.js";
import PostCard from "./components/PostCard.jsx";
import ScrollToTopButton from "./components/ScrollToTopButton.jsx";
import FeedHeader from "./components/FeedHeader.jsx";

const Feed = () => {
  const { user, token } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  // ১. Redux স্টোর থেকে পোস্টের সমস্ত স্টেট বের করে আনা
  const {
    items: posts, // সব পোস্টের অ্যারে
    nextCursor, // পরের পেজের জন্য শেষ পোস্টের সময়
    hasMore, // ডেটাবেসে আরও পোস্ট বাকি আছে কি না (true/false)
    loading, // লোডিং অবস্থা
    error, // কোনো এরর আসলে তার মেসেজ
  } = useSelector((state) => state.posts);
  // console.log(user);
  // console.log(posts[0]);
  // console.log(posts);

  // ২. প্রথমবার কম্পোনেন্ট লোড হলে প্রথম ১০টি পোস্ট নিয়ে আসা
  useEffect(() => {
    // যদি আগে থেকেই স্টোরে পোস্ট লোড করা না থাকে, তবেই কল করবে
    if (posts.length === 0 && hasMore && !loading && !error) {
      dispatch(fetchNewsFeed({ cursor: null, limit: 10 }));
    }
  }, [dispatch, token, posts.length, hasMore, loading, error]);
  // ৩. ইনফিনিট স্ক্রল লজিক (একদম নিচের পোস্টে পৌঁছালে পরের পোস্ট আনবে)
  const observer = useRef();
  const lastPostElementRef = useCallback(
    (node) => {
      if (loading) return; // ইতিমধ্যে লোড হতে থাকলে নতুন রিকোয়েস্ট পাঠাবে না

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        // শেষ পোস্টটি স্ক্রিনে দেখা গেলে এবং আরও পোস্ট বাকি থাকলে কল করবে
        if (entries[0].isIntersecting && hasMore && nextCursor) {
          dispatch(fetchNewsFeed({ cursor: nextCursor, limit: 10 }));
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore, nextCursor, dispatch],
  );
  // কম্পোনেন্ট আনমাউন্ট হলে অবজার্ভার বন্ধ করা
  useEffect(() => {
    return () => {
      if (observer.current) observer.current.disconnect();
    };
  }, []);
  // ৪. ম্যানুয়ালি রিফ্রেশ করার লজিক (যদি কখনো রিফ্রেশ বাটন রাখতে চান)
  const handleRefreshFeed = () => {
    dispatch(fetchNewsFeed({ cursor: null, limit: 10 }));
  };
  return (
    <>
      <div className="w-full max-w-2xl mx-auto px-0 py-4 bg-transparent min-h-screen">
        {/* নিউজফিড হেডার (ক্রিয়েট পোস্ট ও রিফ্রেশ বাটন) */}
        <FeedHeader
          loading={loading}
          handleRefreshFeed={handleRefreshFeed}
          user={user}
        />
        {/* এরর মেসেজ */}
        {error && (
          <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg text-center">
            There is a problem.: {error}
          </div>
        )}

        {/* প্রথমবার লোড হওয়ার সময় লোডার */}
        {loading && posts.length === 0 && (
          <div className="text-center py-10 text-gray-500 animate-pulse">
            News feed is loading...
          </div>
        )}

        {/* পোস্ট না থাকলে মেসেজ */}
        {!loading && posts.length === 0 && !error && (
          <div className="text-center py-10 bg-white rounded-lg shadow-sm text-gray-500">
            There are no posts to show.
          </div>
        )}
        {/* পোস্ট লিস্ট রেন্ডার করা */}
        <div className="space-y-4">
          {posts.map((post, index) => {
            const isLastPost = posts.length === index + 1;
            return (
              <PostCard
                key={post._id}
                post={post}
                innerRef={isLastPost ? lastPostElementRef : null}
              />
            );
          })}
        </div>

        {/* নিচের ইনফিনিট স্ক্রল লোডার */}
        {loading && posts.length > 0 && (
          <div className="text-center py-6 text-sm text-blue-600 font-medium">
            Loading more posts...
          </div>
        )}

        {/* সব পোস্ট শেষ হয়ে গেলে */}
        {!hasMore && posts.length > 0 && (
          <div className="text-center py-6 text-xs sm:text-sm text-gray-500">
            You have seen all the posts! 🎉
          </div>
        )}
        {/* লুপের বাইরে একদম নিচে বাটনটি থাকবে */}
        <ScrollToTopButton onRefresh={handleRefreshFeed} loading={loading} />
      </div>
    </>
  );
};

export default Feed;
