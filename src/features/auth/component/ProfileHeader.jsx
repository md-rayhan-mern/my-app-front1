import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import {
  Camera,
  Pencil,
  UserPlus,
  MessageCircle,
  MapPin,
  MoreHorizontal,
  Users,
  UserPen,
  ImagePlus,
  Eye,
} from "lucide-react";
import ProfileAllTab from "./ProfileAllTab";
import ProfileTabParentContent from "./ProfileTabParentContent";
import AboutSectionTab from "./AboutSectionTab";
import PhotosSectionTab from "./PhotosSectionTab";
import FriendsSectionTab from "./FriendsSectionTab";
import { MediaUploadModal } from "../common/MediaUploadModal";
import { ProfileMediaViewer } from "../common/ProfileMediaViewer";

const ProfileHeader = ({
  isOwnProfile,
  activeTab,
  setActiveTab,
  targetUserId,
}) => {
  const { user: authUser } = useSelector((state) => state.auth);
  const [visitedUser, setVisitedUser] = useState(null);
  const [uploadModalType, setUploadModalType] = useState(null);
  // ✅ শুধুমাত্র নিচের এই নতুন লাইনগুলো যোগ করুন:
  const [activeMenu, setActiveMenu] = useState(null); // "profile" | "cover" | null
  const [viewerData, setViewerData] = useState(null); // { url, type }
  const menuRef = useRef(null);
  useEffect(() => {
    if (isOwnProfile) {
      setVisitedUser(null);
      return;
    }

    const fetchHeaderInfo = async () => {
      try {
        const res = await axiosInstance.get(`/users/header/${targetUserId}`);
        setVisitedUser(res.data.user || res.data);
      } catch (error) {
        console.error("Failed to fetch profile header:", error);
      }
    };

    // if (targetUserId) {
    //   // fetchHeaderInfo();
    // }
  }, [targetUserId, isOwnProfile]);
  // বাইরে ক্লিক করলে ড্রপডাউন মেনু বন্ধ করা
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);
  const user = isOwnProfile ? authUser : visitedUser;
  const showActiveDot = isOwnProfile || user?.isOnline;

  const tabs = [
    { id: "all", label: "All" },
    { id: "about", label: "About" },
    { id: "media", label: "Media" },
    { id: "photos", label: "Photos" },
    { id: "friends", label: "Friends" },
  ];

  //Tab selection maping
  const renderTabContent = () => {
    switch (activeTab) {
      case "all":
        return (
          <ProfileAllTab
            user={user}
            isOwnProfile={isOwnProfile}
            userId={targetUserId}
          >
            <div className="border-gray-200 p-4 text-center text-sm text-gray-500">
              No posts to show yet.
            </div>
          </ProfileAllTab>
        );
      case "about":
        return (
          <AboutSectionTab
            user={user}
            userId={targetUserId}
            isOwnProfile={isOwnProfile}
          />
        );
      case "media":
        return (
          <ProfileTabParentContent
            user={user}
            userId={targetUserId}
            isOwnProfile={isOwnProfile}
          />
        );
      case "photos":
        return (
          <PhotosSectionTab
            user={user}
            userId={targetUserId}
            isOwnProfile={isOwnProfile}
          />
        );
      case "friends":
        return (
          <FriendsSectionTab
            user={user}
            userId={targetUserId}
            isOwnProfile={isOwnProfile}
          />
        );
      default:
        return null;
    }
  };
  return (
    <div>
      <div className="max-w-2xl mx-auto bg-white rounded-none sm:rounded-xl sm:shadow-sm sm:border sm:border-gray-200">
        {/* ১. কভার ফটো সেকশন */}
        <div className="relative w-full h-36 sm:h-48 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-none sm:rounded-t-xl overflow-hidden">
          <img
            key={user?._id}
            src={user?.coverPhoto || "/default-cover.jpg"}
            alt="Cover"
            onClick={() => {
              if (user?.coverPhoto) {
                setViewerData({ url: user.coverPhoto, type: "cover" });
              }
            }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = "none";
            }}
            className={`w-full h-full object-cover ${
              user?.coverPhoto ? "cursor-pointer" : ""
            }`}
          />

          {/* নিজের প্রোফাইল হলে কভার ফটো পরিবর্তনের বাটন */}
          {isOwnProfile && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setUploadModalType("cover");
              }}
              className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 hover:bg-white text-gray-800 text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4 text-gray-700" />
              <span className="hidden sm:inline">Edit cover photo</span>
            </button>
          )}
        </div>

        {/* ২. প্রোফাইল ইনফো ও অ্যাকশন বাটন সেকশন */}
        <div className="px-4 sm:px-6 pb-4 border-b border-gray-700 mt-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            {/* বাম পাশ: ওভারল্যাপ করা প্রোফাইল ছবি */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-3 sm:gap-4 -mt-12 sm:-mt-14 z-10">
              <div
                ref={activeMenu === "profile" ? menuRef : null}
                className="relative shrink-0"
              >
                <img
                  src={user?.profilePic || "/default-avatar.png"}
                  alt={user?.name || "Profile"}
                  onClick={() => {
                    if (isOwnProfile) {
                      setActiveMenu(
                        activeMenu === "profile" ? null : "profile",
                      );
                    } else if (user?.profilePic) {
                      setViewerData({ url: user.profilePic, type: "profile" });
                    }
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/default-avatar.png";
                  }}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-white shadow-md bg-white cursor-pointer"
                />

                {/* অনলাইন সবুজ ডট */}
                {showActiveDot && (
                  <span
                    title="Active now"
                    className="absolute top-1.5 right-1.5 w-4 h-4 bg-green-500 border-2 border-white rounded-full"
                  ></span>
                )}

                {/* প্রোফাইল ছবি আপলোড আইকন */}
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu(null);
                      setUploadModalType("profile");
                    }}
                    title="Update profile picture"
                    className="absolute bottom-1 right-1 lg:right-1.5 p-0.5 lg:p-1.5 bg-[#3A3B3C] hover:bg-[#4E4F50] text-white rounded-full border lg:border-2 border-[#242526] shadow-md transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 fill-white/10" />
                  </button>
                )}

                {/* ফেসবুক স্টাইল ড্রপডাউন মেনু */}
                {activeMenu === "profile" && (
                  <div className="absolute left-0 top-full mt-2 w-56 bg-[#242526] border border-[#3E4042] rounded-xl shadow-2xl py-1.5 z-40 animate-modal-pop">
                    {user?.profilePic && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenu(null);
                          setViewerData({
                            url: user.profilePic,
                            type: "profile",
                          });
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-sm font-medium text-[#E4E6EB] hover:bg-[#3A3B3C] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-[#B0B3B8]" />
                        See profile picture
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMenu(null);
                        setUploadModalType("profile");
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-sm font-medium text-[#E4E6EB] hover:bg-[#3A3B3C] flex items-center gap-2.5 cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4 text-[#B0B3B8]" />
                      Choose profile picture
                    </button>
                  </div>
                )}
              </div>

              {/* Popup Upload modal */}
              <MediaUploadModal
                isOpen={Boolean(uploadModalType)}
                uploadType={uploadModalType}
                onClose={() => setUploadModalType(null)}
              />

              {/* ProfileMediaViewer */}
              <ProfileMediaViewer
                isOpen={Boolean(viewerData)}
                imageUrl={viewerData?.url}
                type={viewerData?.type}
                user={user}
                onClose={() => setViewerData(null)}
              />
            </div>

            {/* ইউজারের নাম, ফলোয়ার/ফ্রেন্ড কাউন্ট ও বায়ো */}
            <div className="flex-1 text-center sm:text-left">
              {/* name */}
              <div className="text-center sm:text-left sm:pb-1">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {user?.name || "User Name"}
                </h1>
              </div>
              {/* friends count */}
              <div className="text-center sm:text-left">
                <p className="text-sm font-semibold text-gray-600 flex items-center justify-center sm:justify-start gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gray-500" />
                  <span className="text-sm text-gray-700 leading-relaxed">
                    {user?.friendsCount || 0} friends
                  </span>
                </p>
              </div>
              {/* Bio & Address */}
              <div className="text-center sm:text-left">
                {(isOwnProfile || user?.bio) && (
                  <div className="text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-1.5">
                      <UserPen className="w-3.5 h-3.5 text-gray-500" />
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {user?.bio || "Create your short description.."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                {(isOwnProfile || user?.address?.addressText || user?.city) && (
                  <p className="text-xs text-gray-500 flex items-center justify-center sm:justify-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>
                      {user?.address?.addressText
                        ? `Lives in ${user.address.addressText}`
                        : user?.city
                          ? `Lives in ${user.city}`
                          : "Add your current city or address"}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* ডান পাশ: অ্যাকশন বাটনসমূহ */}
            <div className="flex items-center justify-center sm:justify-end gap-2 sm:pb-1">
              {isOwnProfile ? (
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                  Edit profile
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add friend
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-300 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ৩. নিচের নেভিগেশন ট্যাব বার */}
        <div className="px-4 sm:px-6 border-t border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-blue-600"
                      : "text-gray-600 hover:bg-gray-50 rounded-lg my-1 py-2"
                  }`}
                >
                  {tab.label}

                  {/* অ্যাক্টিভ ট্যাবের নিচের নীল দাগ */}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full"></span>
                  )}
                </button>
              );
            })}
          </div>

          {/* ডানপাশের থ্রি-ডট বাটন */}
          <button
            type="button"
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Show tabs content */}
      <div className="max-w-4xl mx-auto mt-1">{renderTabContent()}</div>
    </div>
  );
};

export default ProfileHeader;
