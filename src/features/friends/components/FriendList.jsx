import React, { useState, useEffect } from "react";
import { Users } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import FriendCard from "./FriendCard.jsx";
import SerchBox from "./SerchBox.jsx";
import {
  fetchFriendList,
  fetchFriendSuggestions,
  clearSearchResults,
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
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const {
    friends,
    pendingRequests,
    suggestions,
    searchResults,
    searchLoading,
    loading,
  } = useSelector((state) => state.friendship);
  // ✅ পেইজ লোড হলে অটোমেটিক ফ্রেন্ড লিস্ট ও পেন্ডিং রিকোয়েস্ট আনার জন্য:
  useEffect(() => {
    dispatch(fetchFriendList("accepted"));
    dispatch(fetchFriendList("pending"));
  }, [dispatch]);
  // console.log(friends);
  // console.log(suggestions);
  // console.log(pendingRequests);
  // console.log(availableUsers);
  // console.log(availableMeta);

  // const requestsCount = friends.filter((u) => u.status === "request").length;
  // console.log(requestsCount);

  const handleLoadFriends = () => {
    setActiveTab("all");
    setSearchQuery("");
    dispatch(clearSearchResults());
    dispatch(fetchFriendList("accepted"));
  };

  const handleLoadPendingRequests = () => {
    setActiveTab("requests");
    setSearchQuery("");
    dispatch(clearSearchResults());
    dispatch(fetchFriendList("pending"));
  };

  const handleSuggestions = () => {
    setActiveTab("suggestions");
    setSearchQuery("");
    dispatch(clearSearchResults());
    dispatch(fetchFriendSuggestions({ page: 1, limit: 12 }));
  };
  // ফিল্টারিং লজিক
  const isSearching = searchQuery.trim().length > 0;
  const getDisplayUsers = () => {
    if (isSearching) return searchResults;
    if (activeTab === "requests") return pendingRequests;
    if (activeTab === "suggestions") return suggestions;
    return friends;
  };

  const displayUsers = getDisplayUsers();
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
            {/* ✅ ১. SerchBox-এ প্রপস পাস করা হলো */}
            <SerchBox
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              activeTab={activeTab}
            />
          </div>

          {/* নেভিগেশন ট্যাব (ডিজাইন হুবহু রাখা হয়েছে) */}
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
              className={`px-4 py-2 flex items-center gap-1.5 rounded-full text-sm font-semibold whitespace-nowrap ${
                activeTab === "suggestions"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Suggestions
              {/* ✅ ২. suggestions?.length > 0 ঠিক করা হলো */}
              {suggestions?.length > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {suggestions?.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ফ্রেন্ড লিস্ট গ্রিড */}
        <div className="p-4 sm:p-6">
          {/* ✅ ৩. loading ও displayUsers দিয়ে লিস্ট রেন্ডার করা হলো */}
          {loading || searchLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500 font-medium">লোড হচ্ছে...</p>
            </div>
          ) : displayUsers?.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No results found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {displayUsers.map((item) => (
                <FriendCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default FriendList;
