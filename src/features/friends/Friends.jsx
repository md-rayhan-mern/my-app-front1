import React from "react";
import FriendList from "./components/FriendList";
import { useDispatch, useSelector } from "react-redux";
import {
  acceptFriendRequest,
  fetchFriendList,
  sendFriendRequest,
  removeFriendship,
  fetchAvailableUsers,
  fetchFriendSuggestions,
} from "./friendsSlice.js";

const Friends = () => {
  const dispatch = useDispatch();

  // ১. বন্ধুদের লিস্ট আনার হ্যান্ডলার
  const handleLoadFriends = () => {
    dispatch(fetchFriendList("accepted"));
  };

  // ২. আমার কাছে আসা রিকোয়েস্ট লিস্ট আনার হ্যান্ডলার
  const handleLoadPendingRequests = () => {
    dispatch(fetchFriendList("pending"));
  };

  // ৩. অ্যাভেইলেবল ইউজারদের লিস্ট আনার হ্যান্ডলার
  const handleLoadAvailableUsers = () => {
    dispatch(fetchAvailableUsers({ page: 1, limit: 12 }));
  };

  // ৪. ফ্রেন্ড রিকোয়েস্ট পাঠানোর হ্যান্ডলার
  const handleSendRequest = (userId) => {
    dispatch(sendFriendRequest(userId));
  };

  // ৫. ফ্রেন্ড রিকোয়েস্ট অ্যাকসেপ্ট করার হ্যান্ডলার
  const handleAcceptRequest = (requesterId) => {
    dispatch(acceptFriendRequest(requesterId));
  };

  // ৬. আনফ্রেন্ড / রিকোয়েস্ট বাতিল বা ক্যান্সেল করার হ্যান্ডলার
  const handleRemoveOrCancel = (targetId) => {
    dispatch(removeFriendship(targetId));
  };
  return (
    <div className="w-full  max-w-2xl mx-auto px-2 sm:px-4 py-4 bg-transparent min-h-screen">
      <FriendList />
    </div>
  );
};

export default Friends;
