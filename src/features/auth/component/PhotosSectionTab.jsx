import React, { useState } from "react";
import {
  MoreHorizontal,
  Search,
  Pencil,
  SquarePen,
  Plus,
  FolderPlus,
  Image as ImageIcon,
} from "lucide-react";

// ডেমো ছবির তালিকা (আপনি আপনার আসল ইমেজ URL দিয়ে পরিবর্তন করে নেবেন)
const YOUR_PHOTOS = [
  { id: 1, url: "https://unsplash.com", alt: "Log screenshot 1" },
  { id: 2, url: "https://unsplash.com", alt: "Log screenshot 2" },
  { id: 3, url: "https://unsplash.com", alt: "Log screenshot 3" },
  { id: 4, url: "https://unsplash.com", alt: "Portrait photo" },
  { id: 5, url: "https://unsplash.com", alt: "Full stack banner" },
  { id: 6, url: "https://unsplash.com", alt: "Outdoor photo" },
  { id: 7, url: "https://unsplash.com", alt: "Bike photo" },
  { id: 8, url: "https://unsplash.com", alt: "Design banner" },
  { id: 9, url: "https://unsplash.com", alt: "UI layout" },
  { id: 10, url: "https://unsplash.com", alt: "Team photo" },
];

const PHOTOS_OF_YOU = [
  { id: 101, url: "https://unsplash.com", alt: "Tagged photo 1" },
  { id: 102, url: "https://unsplash.com", alt: "Tagged photo 2" },
  { id: 103, url: "https://unsplash.com", alt: "Tagged photo 3" },
];

const ALBUMS = [
  {
    id: 201,
    title: "Profile pictures",
    count: "12 items",
    cover: "https://unsplash.com",
  },
  {
    id: 202,
    title: "Cover photos",
    count: "8 items",
    cover: "https://unsplash.com",
  },
  {
    id: 203,
    title: "Mobile uploads",
    count: "45 items",
    cover: "https://unsplash.com",
  },
];

const PHOTO_TABS = [
  { id: "your_photos", label: "Your photos" },
  { id: "photos_of_you", label: "Photos of you" },
  { id: "albums", label: "Albums" },
];

export default function PhotosSectionTab() {
  const [activeTab, setActiveTab] = useState("your_photos");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // সার্চ ফিল্টার লজিক
  const filterPhotos = (photos) => {
    if (!searchQuery.trim()) return photos;
    return photos.filter((photo) =>
      photo.alt.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  };

  return (
    <div className="min-h-screen text-[#e4e6eb]  flex justify-center items-start font-sans">
      {/* মূল কার্ড কন্টেইনার */}
      <div className="w-full overflow-hidden relative p-4">
        {/* উপরের হেডার অংশ (Photos + Add photos/video + Three dots) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <h2 className="text-xl font-bold text-[#e4e6eb]">Photos</h2>

          <div className="flex items-center gap-2">
            <button className="text-[#2d88ff] hover:bg-[#2d88ff]/10 font-semibold text-[15px] px-3 py-1.5 rounded-md transition-colors cursor-pointer">
              Add photos/video
            </button>
            <button
              title="More options"
              className="w-9 h-9 rounded-full bg-[#3a3b3c] hover:bg-[#4e4f50] text-[#e4e6eb] flex items-center justify-center transition-colors cursor-pointer"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* সাব-ট্যাব এবং ডানপাশের সার্চ বাটন */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3e4042]/60 pb-2 mb-4">
          {/* ট্যাব লিস্ট */}
          <nav
            role="tablist"
            className="flex items-center gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden"
          >
            {PHOTO_TABS.map((tab) => {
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
                  {/* অ্যাক্টিভ ট্যাবের নিচের নীল বর্ডার */}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#2d88ff] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* সার্চ আইকন / ইনপুট বক্স */}
          <div className="flex items-center">
            {showSearch ? (
              <div className="flex items-center bg-[#3a3b3c] rounded-full px-3 py-1.5">
                <Search className="w-4 h-4 text-[#b0b3b8] mr-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search photos..."
                  autoFocus
                  className="bg-transparent text-sm text-[#e4e6eb] placeholder-[#b0b3b8] focus:outline-none w-36 sm:w-48"
                />
                <button
                  onClick={() => {
                    setShowSearch(false);
                    setSearchQuery("");
                  }}
                  className="text-xs text-[#b0b3b8] hover:text-white ml-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSearch(true)}
                title="Search photos"
                className="p-2 rounded-full text-[#2d88ff] hover:bg-[#3a3b3c] transition-colors cursor-pointer"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* ১. Your Photos Tab */}
        {activeTab === "your_photos" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {filterPhotos(YOUR_PHOTOS).map((photo) => (
              <div
                key={photo.id}
                className="group relative aspect-square bg-[#18191a] rounded-lg overflow-hidden border border-[#3e4042]/40 cursor-pointer"
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {/* ছবির উপরের হালকা অন্ধকার ওভারলে (হোভার করলে) */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />

                {/* উপরের ডান কোণার পেন্সিল (Edit) বাটন */}
                <button
                  title="Edit photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    alert(`Editing: ${photo.alt}`);
                  }}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ২. Photos of You Tab */}
        {activeTab === "photos_of_you" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {filterPhotos(PHOTOS_OF_YOU).map((photo) => (
              <div
                key={photo.id}
                className="group relative aspect-square bg-[#18191a] rounded-lg overflow-hidden border border-[#3e4042]/40 cursor-pointer"
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  title="Edit photo"
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ৩. Albums Tab */}
        {activeTab === "albums" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {/* Create Album কার্ড */}
            <div className="aspect-square bg-[#3a3b3c]/50 hover:bg-[#3a3b3c] rounded-lg border border-dashed border-[#b0b3b8]/40 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors">
              <div className="w-11 h-11 rounded-full bg-[#242526] flex items-center justify-center text-[#e4e6eb]">
                <Plus className="w-6 h-6" />
              </div>
              <span className="text-sm font-semibold text-[#e4e6eb]">
                Create album
              </span>
            </div>

            {/* বিদ্যমান অ্যালবাম কার্ডসমূহ */}
            {ALBUMS.map((album) => (
              <div key={album.id} className="group cursor-pointer">
                <div className="aspect-square bg-[#18191a] rounded-lg overflow-hidden border border-[#3e4042]/40 mb-1.5">
                  <img
                    src={album.cover}
                    alt={album.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h4 className="text-[15px] font-semibold text-[#e4e6eb] truncate">
                  {album.title}
                </h4>
                <p className="text-xs text-[#b0b3b8]">{album.count}</p>
              </div>
            ))}
          </div>
        )}

        {/* নিচের ডান কোণার ফ্লোটিং এডিট বাটন */}
        <div className="flex justify-end mt-6">
          <button
            title="Manage Photos"
            className="w-10 h-10 rounded-full bg-[#3a3b3c] hover:bg-[#4e4f50] text-[#e4e6eb] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          >
            <SquarePen className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
