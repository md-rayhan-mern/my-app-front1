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
  // const { friends, pendingRequests } = useSelector((state) => state.friendship);
  // const { items, unreadCount } = useSelector((state) => state.notifications);

  useEffect(() => {
    // If the user is not logged in, disconnect the socket and clear the notifications.
    if (!isAuthenticated || !user?._id) {
      socket.disconnect();
      dispatch(clearNotifications());
      dispatch(clearFriendshipState());
      return;
    }
    // 1. Fetching old notifications and the unread count as soon as the page loads
    dispatch(fetchNotifications({ page: 1, limit: 20 }));
    dispatch(fetchFriendList("pending"));
    dispatch(fetchFriendList("accepted"));
    // 2. Connecting the socket
    socket.connect();
    // 3. Registering in the server's `onlineUsers` map upon connecting or reconnecting.
    const handleConnect = () => {
      socket.emit("register_user", user._id);
    };
    if (socket.connected) {
      handleConnect();
    }
    socket.on("connect", handleConnect);
    // 4. Receiving real-time notifications from the server
    const handleNewNotification = (newNotif) => {
      console.log("🔥 Live notification come:", newNotif);
      // Adding to the Redux store (will be placed at the beginning of the list, and `unreadCount` will increase by 1)
      dispatch(addRealTimeNotification(newNotif));
      if (newNotif.type === "friend_request") {
        dispatch(addRealTimeFriendRequest(newNotif));
      }
      if (newNotif.type === "friend_accept") {
        dispatch(fetchFriendList("accepted"));
      }

      // Displaying the notification that includes the user's name
      const senderName = newNotif?.sender?.name || "Someone";
      const messageMap = {
        like: `${senderName} Reacted to your post/comment`,
        comment: `${senderName} Commented on your post`,
        reply: `${senderName} Replied to your comment`,
        friend_request: `${senderName} Sent you a friend request`,
        friend_accept: `${senderName} Accepted your friend request`,
        new_post: `${senderName} Shared a new post`,
      };

      toast(messageMap[newNotif.type] || "A new notification has arrived!", {
        icon: "🔔",
      });
    };

    socket.on("new_notification", handleNewNotification);

    // 5. Cleanup function
    return () => {
      socket.off("connect", handleConnect);
      socket.off("new_notification", handleNewNotification);
      socket.disconnect();
    };
  }, [isAuthenticated, user?._id, dispatch]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Global Menu Bar */}
      <Navbar />
      {/* Other pages of the router will be rendered here. */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
