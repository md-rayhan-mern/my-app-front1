import React, { useState } from "react";
import { Users } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import FriendCard from "./FriendCard.jsx";
import SerchBox from "./SerchBox.jsx";
import {
  fetchFriendList,
  fetchFriendSuggestions,
  acceptFriendRequest,
  fetchAvailableUsers,
} from "../friendsSlice.js";

// ডামি ডেটা
const initialFriendsData = [
  {
    _id: 1,
    name: "তানভীর আহমেদ",
    mutualFriends: 14,
    avatar: "https://unsplash.com",
    status: "friend",
    isOnline: true,
  },
  {
    _id: 2,
    name: "নুসরাত জাহান মিম",
    mutualFriends: 28,
    avatar: "https://unsplash.com",
    status: "request",
    isOnline: false,
  },
  {
    _id: 3,
    name: "সাকিব আল হাসান",
    mutualFriends: 5,
    avatar: "https://unsplash.com",
    status: "suggestion",
    isOnline: true,
  },
  {
    _id: 4,
    name: "ফারহানা আক্তার",
    mutualFriends: 42,
    avatar: "https://unsplash.com",
    status: "friend",
    isOnline: true,
  },
  {
    _id: 5,
    name: "রাফিউল ইসলাম",
    mutualFriends: 9,
    avatar: "https://unsplash.com",
    status: "request",
    isOnline: false,
  },
  {
    _id: 6,
    name: "সাদিয়া আফরিন",
    mutualFriends: 19,
    avatar: "https://unsplash.com",
    status: "suggestion",
    isOnline: false,
  },
];
const FriendList = () => {
  const dispatch = useDispatch();
  //const [users, setUsers] = useState(initialFriendsData);
  const { user } = useSelector((state) => state.auth);
  console.log(user._id);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  //const [sentRequests, setSentRequests] = useState([]);
  const {
    friends,
    pendingRequests,
    sentRequests,
    availableUsers,
    availableMeta,
    suggestions,
    suggestionsMeta,
    loading,
    moreLoading,
    actionLoading,
    error,
  } = useSelector((state) => state.friendship);
  console.log(friends);
  console.log(suggestions);
  console.log(pendingRequests);
  console.log(availableUsers);
  console.log(availableMeta);

  // ফিল্টারিং লজিক
  const filteredUsers = initialFriendsData.filter((user) => {
    //console.log(user);

    const matchesSearch = user.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    if (activeTab === "all") return user.status === "friend" && matchesSearch;
    if (activeTab === "requests")
      return user.status === "request" && matchesSearch;
    if (activeTab === "suggestions")
      return user.status === "suggestion" && matchesSearch;
    return matchesSearch;
  });
  // const requestsCount = friends.filter((u) => u.status === "request").length;
  // console.log(requestsCount);

  const handleLoadFriends = () => {
    setActiveTab("all");
    dispatch(fetchFriendList("accepted"));
    //dispatch(fetchAvailableUsers());
  };
  // ২. পরের পেজ লোড করার হ্যান্ডলার ফাংশন
  const handleLoadMoreUsers = () => {
    if (availableMeta?.hasMore && !moreLoading) {
      dispatch(
        fetchAvailableUsers({
          page: availableMeta.page + 1,
          limit: 12,
        }),
      );
    }
  };
  // ২. আমার কাছে আসা রিকোয়েস্ট লিস্ট আনার হ্যান্ডলার
  const handleLoadPendingRequests = () => {
    setActiveTab("requests");
    dispatch(fetchFriendList("pending"));
  };
  // ২. আমার কাছে আসা রিকোয়েস্ট লিস্ট আনার হ্যান্ডলার
  const handleSuggestions = () => {
    setActiveTab("suggestions");
    dispatch(fetchFriendSuggestions());
  };

  return (
    <div className=" min-h-screen rounded-2xl bg-gray-100 py-4 px-2 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* হেডার এবং সার্চ বার */}
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="shrink-0">
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-7 h-7 text-blue-600" />
                Friends
              </h1>
              <p className="text-sm text-gray-500 mt-0.5 whitespace-nowrap">
                {friends?.length} Friends are connected.
              </p>
            </div>
            {/* Serch Input */}
            <SerchBox />
          </div>

          {/* নেভিগেশন ট্যাব */}
          <div className="flex items-center gap-2 mt-5 overflow-x-auto pb-1">
            <button
              onClick={() => handleLoadFriends()}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                activeTab === "all"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              All friends ({friends?.length})
            </button>

            <button
              onClick={() => handleLoadPendingRequests()}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "requests"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Friend Request
              {pendingRequests?.length > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {pendingRequests?.length}
                </span>
              )}
            </button>

            <button
              onClick={() => handleSuggestions()}
              className={`px-4 py-2 flex items-center gap-1.5  rounded-full text-sm font-semibold whitespace-nowrap ${
                activeTab === "suggestions"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Suggestions
              {suggestions > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {suggestions?.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ফ্রেন্ড লিস্ট গ্রিড */}
        <div className="p-4 sm:p-6">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No results found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {friends.map((user) => (
                <FriendCard key={user._id} user={user} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default FriendList;
