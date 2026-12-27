import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import SerchBox from "../../friends/components/SerchBox.jsx";
import { Users, MoreHorizontal } from "lucide-react";
import {
  fetchFriendList,
  searchUsersThunk,
  clearSearchResults,
} from "../../friends/friendsSlice.js";
import {
  FRIENDSHIP_STATUS,
  SEARCH_FILTERS,
} from "../../../constants/socialConstants";
import FriendCard from "../../friends/components/FriendCard";

// ডেমো ফ্রেন্ডস তালিকা (আপনার স্ক্রিনশটের তথ্য অনুযায়ী)
const FRIENDS_DATA = [
  {
    id: 1,
    name: "Mb Sifat",
    mutual: "10 mutual friends",
    avatar: "https://unsplash.com",
    category: [
      "friends",
      "recently_added",
      "current_city",
      "followers",
      "following",
    ],
  },
  {
    id: 2,
    name: "Rakib R. Rahman",
    mutual: "25 mutual friends",
    avatar: "https://unsplash.com",
    category: ["friends", "hometown", "followers", "following"],
  },
  {
    id: 3,
    name: "Far Din",
    mutual: "15 mutual friends",
    avatar: "https://unsplash.com",
    category: ["friends", "recently_added", "birthdays", "following"],
  },
  {
    id: 4,
    name: "MD Hasan Kban",
    mutual: "84 mutual friends",
    avatar: "https://unsplash.com",
    category: ["friends", "current_city", "hometown", "followers"],
  },
  {
    id: 5,
    name: "Md Suny",
    mutual: "30 mutual friends",
    avatar: "https://unsplash.com",
    category: ["friends", "birthdays", "followers", "following"],
  },
  {
    id: 6,
    name: "Shadin Ahmed",
    mutual: "",
    avatar: null, // ডিফল্ট অ্যাভাটার দেখানোর জন্য null রাখা হয়েছে
    category: ["friends", "recently_added", "following"],
  },
];

const FRIEND_TABS = [
  { id: "friends", label: "Friends" },
  { id: "recently_added", label: "Recently Added" },
  { id: "birthdays", label: "Birthdays" },
  { id: "current_city", label: "Current city" },
  { id: "hometown", label: "Hometown" },
  { id: "followers", label: "Followers" },
  { id: "following", label: "Following" },
];
const LIMIT = 12;
export default function FriendsSectionTab() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("friends");
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const {
    friends,
    friendsMeta,
    pendingRequests,
    pendingMeta,
    suggestions,
    suggestionsMeta,
    searchResults,
    searchMeta,
    searchLoading,
    searchMoreLoading,
    loading,
    moreLoading,
  } = useSelector((state) => state.friendship);
  // To automatically fetch the friend list and pending requests when the page loads
  useEffect(() => {
    dispatch(
      fetchFriendList({
        status: FRIENDSHIP_STATUS.ACCEPTED,
        page: 1,
        limit: LIMIT,
      }),
    );
  }, [dispatch]);
  //for button  handler
  const handleLoadFriends = () => {
    setActiveTab("all");
    setSearchQuery("");
    dispatch(clearSearchResults());
    dispatch(
      fetchFriendList({
        status: FRIENDSHIP_STATUS.ACCEPTED,
        page: 1,
        limit: LIMIT,
      }),
    );
  };
  // Filtering logic
  const isSearching = searchQuery.trim().length > 0;
  const getDisplayUsers = () => {
    if (isSearching) {
      return {
        users: searchResults,
        meta: searchMeta,
        isMoreLoading: searchMoreLoading,
      };
    }
    return {
      users: friends,
      meta: friendsMeta,
      isMoreLoading: moreLoading,
    };
  };
  const {
    users: displayUsers,
    meta: currentMeta,
    isMoreLoading,
  } = getDisplayUsers();
  // সব ট্যাবের জন্য একক "Show More" হ্যান্ডলার
  const handleShowMore = () => {
    if (!currentMeta?.hasMore || isMoreLoading) return;
    const nextPage = (currentMeta.page || 1) + 1;

    if (isSearching) {
      const filter = activeTab === "friends";

      dispatch(
        searchUsersThunk({
          query: searchQuery.trim(),
          filter,
          page: nextPage,
          limit: LIMIT,
        }),
      );
    } else {
      dispatch(
        fetchFriendList({
          status: FRIENDSHIP_STATUS.ACCEPTED,
          page: nextPage,
          limit: LIMIT,
        }),
      );
    }
  };

  console.log(displayUsers);

  return (
    <div className="min-h-screen  text-[#e4e6eb]  flex justify-center items-start font-sans">
      {/* মূল কার্ড কন্টেইনার */}
      <div className="w-full  p-4 relative  ">
        {/* উপরের হেডার অংশ: Friends + Search + Action Links + Three dots */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
          <h2 className="text-xl font-bold text-[#e4e6eb]">Friends</h2>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* সার্চ ইনপুট বক্স */}
            <div
              className={
                activeTab === "friends"
                  ? `relative flex-1 sm:flex-initial`
                  : `hidden`
              }
            >
              <SerchBox
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                activeTab={activeTab}
              />
            </div>

            <button className="text-[#2d88ff] hover:bg-[#2d88ff]/10 font-semibold text-[15px] px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer">
              Friend requests
            </button>

            <button className="text-[#2d88ff] hover:bg-[#2d88ff]/10 font-semibold text-[15px] px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer">
              Find friends
            </button>

            <button
              title="More options"
              className="w-9 h-9 rounded-full bg-[#3a3b3c] hover:bg-[#4e4f50] text-[#e4e6eb] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* সাব-ট্যাব নেভিগেশন (মোবাইলে অনুভূমিক স্ক্রলযোগ্য) */}
        <nav
          role="tablist"
          className="flex items-center gap-1 overflow-x-auto border-b border-[#3e4042]/60 pb-1 mb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {FRIEND_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 py-2.5 text-[15px] font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#2d88ff]"
                    : "text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb]"
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#2d88ff] rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Friend List Grid */}
        <div className="p-4 sm:p-6 max-h-[65vh] overflow-y-auto">
          {/* 3. The list was rendered using `loading` and `displayUsers`. */}
          {loading || searchLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500 font-medium">Loading...</p>
            </div>
          ) : displayUsers?.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No results found</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {displayUsers.map((item, index) => (
                  <FriendCard
                    key={item.friend?._id || item._id}
                    item={item}
                    isNearBottom={
                      displayUsers.length <= 2 ||
                      index >= displayUsers.length - 2
                    }
                  />
                ))}
              </div>
              {/* পেজিনেশনের জন্য Show More বাটন */}
              {currentMeta?.hasMore && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={handleShowMore}
                    disabled={isMoreLoading}
                    className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 disabled:opacity-60 text-gray-800 text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
                  >
                    {isMoreLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading more...
                      </>
                    ) : (
                      "Show More"
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
