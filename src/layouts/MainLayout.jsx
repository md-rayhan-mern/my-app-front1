import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { socket } from "../socket/socket.js";
import {
  fetchNotifications,
  addRealTimeNotification,
  clearNotifications,
} from "../features/NotificationWidget/notificationSlice.js";
import {
  fetchFriendList,
  addRealTimeFriendRequest,
  clearFriendshipState,
} from "../features/friends/friendsSlice.js";
import { Outlet } from "react-router";
import Navbar from "../components/common/Navbar";

const MainLayout = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { friends, pendingRequests } = useSelector((state) => state.friendship);
  const { items, unreadCount } = useSelector((state) => state.notifications);
  // console.log("📊 Redux Live State:", {
  //   pendingCount: pendingRequests.length,
  //   pendingRequests,
  //   friendsCount: friends.length,
  //   unreadNotifications: unreadCount,
  // });
  // console.log(items);

  useEffect(() => {
    // ইউজার লগইন না থাকলে সকেট ডিসকানেক্ট করে নোটিফিকেশন ক্লিয়ার করবে
    if (!isAuthenticated || !user?._id) {
      socket.disconnect();
      dispatch(clearNotifications());
      dispatch(clearFriendshipState());
      return;
    }
    // ১. পেজ লোড হওয়ার সাথে সাথে পুরনো নোটিফিকেশন ও আনরিড কাউন্ট আনা
    dispatch(fetchNotifications({ page: 1, limit: 20 }));
    dispatch(fetchFriendList("pending"));
    dispatch(fetchFriendList("accepted"));
    // ২. সকেট কানেক্ট করা
    socket.connect();
    // ৩. কানেক্ট হওয়ার সাথে সাথে বা রিকানেক্ট হলে সার্ভারের onlineUsers ম্যাপে রেজিস্টার করা
    const handleConnect = () => {
      socket.emit("register_user", user._id);
    };
    if (socket.connected) {
      handleConnect();
    }
    socket.on("connect", handleConnect);
    // ৪. সার্ভার থেকে আসা রিয়েল-টাইম নোটিফিকেশন রিসিভ করা
    const handleNewNotification = (newNotif) => {
      console.log("🔥 Live notification come:", newNotif);
      // Redux স্টোরে যোগ করা (লিস্টের শুরুতে বসবে এবং unreadCount ১ বাড়বে)
      dispatch(addRealTimeNotification(newNotif));
      if (newNotif.type === "friend_request") {
        dispatch(addRealTimeFriendRequest(newNotif));
      }
      if (newNotif.type === "friend_accept") {
        dispatch(fetchFriendList("accepted"));
      }

      // ইউজারের নামসহ সুন্দর একটি টোস্ট নোটিফিকেশন দেখানো
      const senderName = newNotif?.sender?.name || "কেউ একজন";
      const messageMap = {
        like: `${senderName} আপনার পোস্ট/কমেন্টে রিয়্যাক্ট দিয়েছেন`,
        comment: `${senderName} আপনার পোস্টে কমেন্ট করেছেন`,
        reply: `${senderName} আপনার কমেন্টে রিপ্লাই দিয়েছেন`,
        friend_request: `${senderName} আপনাকে ফ্রেন্ড রিকোয়েস্ট পাঠিয়েছেন`,
        friend_accept: `${senderName} আপনার ফ্রেন্ড রিকোয়েস্ট গ্রহণ করেছেন`,
        new_post: `${senderName} একটি নতুন পোস্ট শেয়ার করেছেন`,
      };

      toast(messageMap[newNotif.type] || "নতুন একটি নোটিফিকেশন এসেছে!", {
        icon: "🔔",
      });
    };

    socket.on("new_notification", handleNewNotification);

    // ৫. ক্লিনআপ ফাংশন
    return () => {
      socket.off("connect", handleConnect);
      socket.off("new_notification", handleNewNotification);
      socket.disconnect();
    };
  }, [isAuthenticated, user?._id, dispatch]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* গ্লোবাল মেনুবার */}
      <Navbar />
      {/* রাউটারের অন্যান্য পেজগুলো এখানে রেন্ডার হবে */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
