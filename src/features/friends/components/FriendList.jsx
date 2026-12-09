import React, { useState } from "react";
import { Users } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import FriendCard from "./FriendCard.jsx";
import SerchBox from "./SerchBox.jsx";
import { fetchFriendList, fetchFriendSuggestions } from "../friendsSlice.js";

// ডামি ডেটা
const initialFriendsData = [
  {
    id: 1,
    name: "তানভীর আহমেদ",
    mutualFriends: 14,
    avatar: "https://unsplash.com",
    status: "friend",
    isOnline: true,
  },
  {
    id: 2,
    name: "নুসরাত জাহান মিম",
    mutualFriends: 28,
    avatar: "https://unsplash.com",
    status: "request",
    isOnline: false,
  },
  {
    id: 3,
    name: "সাকিব আল হাসান",
    mutualFriends: 5,
    avatar: "https://unsplash.com",
    status: "suggestion",
    isOnline: true,
  },
  {
    id: 4,
    name: "ফারহানা আক্তার",
    mutualFriends: 42,
    avatar: "https://unsplash.com",
    status: "friend",
    isOnline: true,
  },
  {
    id: 5,
    name: "রাফিউল ইসলাম",
    mutualFriends: 9,
    avatar: "https://unsplash.com",
    status: "request",
    isOnline: false,
  },
  {
    id: 6,
    name: "সাদিয়া আফরিন",
    mutualFriends: 19,
    avatar: "https://unsplash.com",
    status: "suggestion",
    isOnline: false,
  },
];
const FriendList = () => {
  const dispatch = useDispatch();
  const [users, setUsers] = useState(initialFriendsData);
  const { user } = useSelector((state) => state.auth);
  //console.log(user?.friendsCount);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sentRequests, setSentRequests] = useState([]);
  const { friends, pendingRequests, availableUsers, loading } = useSelector(
    (state) => state.friendship,
  );
  console.log(friends?.length);
  console.log(pendingRequests?.length);
  console.log(availableUsers);

  // ফিল্টারিং লজিক
  const filteredUsers = users.filter((user) => {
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

  // অ্যাকশন ফাংশনসমূহ
  const handleConfirmRequest = (id) => {
    setUsers(
      users.map((user) =>
        user.id === id ? { ...user, status: "friend" } : user,
      ),
    );
  };

  const handleRemoveUser = (id) => {
    setUsers(users.filter((user) => user.id !== id));
  };

  const handleAddFriend = (id) => {
    setSentRequests((prev) =>
      prev.includes(id) ? prev.filter((reqId) => reqId !== id) : [...prev, id],
    );
  };

  const requestsCount = users.filter((u) => u.status === "request").length;
  const suggestionsCount = users.filter(
    (u) => u.status === "suggestion",
  ).length;
  // ১. বন্ধুদের লিস্ট আনার হ্যান্ডলার
  const handleLoadFriends = () => {
    setActiveTab("all");
    dispatch(fetchFriendList("accepted"));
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
              {suggestionsCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {suggestionsCount}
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
                <FriendCard
                  key={user.id}
                  user={user}
                  isRequestSent={sentRequests.includes(user.id)}
                  onConfirm={handleConfirmRequest}
                  onRemove={handleRemoveUser}
                  onAddFriend={handleAddFriend}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default FriendList;
