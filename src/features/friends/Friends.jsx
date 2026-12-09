import React from "react";
import FriendList from "./components/FriendList";
import { useDispatch, useSelector } from "react-redux";
import {
  acceptFriendRequest,
  removeFriendship,
  sendFriendRequest,
} from "./friendsSlice.js";

const Friends = () => {
  const dispatch = useDispatch();
  const { friends, loading } = useSelector((state) => state.friendship);
  console.log(friends);
  const handleAcceptFriendRequest = (requesterId) => {
    dispatch(acceptFriendRequest(requesterId));
  };
  return (
    <div className="w-full  max-w-2xl mx-auto px-2 sm:px-4 py-4 bg-transparent min-h-screen">
      <FriendList />
      <button
        onClick={() => handleAcceptFriendRequest("6af8a500f45d7e685cceaa33")}
        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
      >
        acceptFriendRequest
      </button>
      <button
        onClick={() => handleAcceptFriendRequest("6af8a500f45d7e685cceaa33")}
        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
      >
        acceptFriendRequest
      </button>
    </div>
  );
};

export default Friends;
