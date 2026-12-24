import React, { useState } from "react";
import {
  Search,
  MoreHorizontal,
  User,
  SquarePen,
  UserMinus,
  UserCheck,
  Star,
} from "lucide-react";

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

export default function FriendsSectionTab() {
  const [activeTab, setActiveTab] = useState("friends");
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);

  // ট্যাব এবং সার্চ কোয়েরি অনুযায়ী ফ্রেন্ড ফিল্টার
  const filteredFriends = FRIENDS_DATA.filter((friend) => {
    const matchesTab = friend.category.includes(activeTab);
    const matchesSearch = friend.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="min-h-screen  text-[#e4e6eb]  flex justify-center items-start font-sans">
      {/* মূল কার্ড কন্টেইনার */}
      <div className="w-full  p-4 relative  ">
        {/* উপরের হেডার অংশ: Friends + Search + Action Links + Three dots */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
          <h2 className="text-xl font-bold text-[#e4e6eb]">Friends</h2>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* সার্চ ইনপুট বক্স */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-[#b0b3b8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="w-full sm:w-52 bg-[#3a3b3c] text-[#e4e6eb] placeholder-[#b0b3b8] text-[15px] pl-10 pr-4 py-1.5 rounded-full focus:outline-none focus:ring-1 focus:ring-[#2d88ff]"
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

        {/* ফ্রেন্ডস গ্রিড (মোবাইলে ১ কলাম, ট্যাবলেট/ডেস্কটপে ২ কলাম) */}
        {filteredFriends.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredFriends.map((friend) => (
              <div
                key={friend.id}
                className="relative flex items-center justify-between p-3 rounded-lg border border-[#3e4042]/70 bg-[#242526] hover:bg-[#3a3b3c]/30 transition-colors"
              >
                {/* বামপাশে প্রোফাইল ছবি ও নাম */}
                <div className="flex items-center gap-3.5 min-w-0">
                  {friend.avatar ? (
                    <img
                      src={friend.avatar}
                      alt={friend.name}
                      className="w-20 h-20 rounded-lg object-cover shrink-0 border border-[#3e4042]/50 cursor-pointer"
                    />
                  ) : (
                    /* ছবি না থাকলে স্ক্রিনশটের Shadin Ahmed-এর মতো ডিফল্ট অ্যাভাটার */
                    <div className="w-20 h-20 rounded-lg bg-[#d8dadf] flex items-end justify-center overflow-hidden shrink-0 cursor-pointer">
                      <User className="w-16 h-16 text-[#8a8d91] fill-[#8a8d91] translate-y-2" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="text-[16px] font-semibold text-[#e4e6eb] hover:underline cursor-pointer truncate">
                      {friend.name}
                    </h3>
                    {friend.mutual && (
                      <p className="text-[13px] text-[#b0b3b8] mt-0.5 truncate">
                        {friend.mutual}
                      </p>
                    )}
                  </div>
                </div>

                {/* ডানপাশের থ্রি-ডট মেনু বাটন */}
                <div className="relative shrink-0 ml-2">
                  <button
                    onClick={() =>
                      setOpenMenuId(openMenuId === friend.id ? null : friend.id)
                    }
                    title="Friend options"
                    className="w-9 h-9 rounded-full hover:bg-[#3a3b3c] text-[#b0b3b8] hover:text-[#e4e6eb] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>

                  {/* ড্রপডাউন অপশন মেনু */}
                  {openMenuId === friend.id && (
                    <div className="absolute right-0 top-10 w-44 bg-[#242526] border border-[#3e4042] rounded-lg shadow-xl py-1.5 z-20">
                      <button
                        onClick={() => setOpenMenuId(null)}
                        className="w-full px-3 py-2 text-left text-sm text-[#e4e6eb] hover:bg-[#3a3b3c] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Star className="w-4 h-4 text-[#b0b3b8]" /> Favorites
                      </button>
                      <button
                        onClick={() => setOpenMenuId(null)}
                        className="w-full px-3 py-2 text-left text-sm text-[#e4e6eb] hover:bg-[#3a3b3c] flex items-center gap-2.5 cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4 text-[#b0b3b8]" /> Edit
                        Friend List
                      </button>
                      <button
                        onClick={() => setOpenMenuId(null)}
                        className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-[#3a3b3c] flex items-center gap-2.5 cursor-pointer"
                      >
                        <UserMinus className="w-4 h-4" /> Unfriend
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-[#b0b3b8] text-[15px]">
            No friends found matching your criteria.
          </div>
        )}

        {/* নিচের ডান কোণার ফ্লোটিং এডিট বাটন */}
        <div className="flex justify-end mt-6">
          <button
            title="Manage Friends"
            className="w-10 h-10 rounded-full bg-[#3a3b3c] hover:bg-[#4e4f50] text-[#e4e6eb] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          >
            <SquarePen className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
