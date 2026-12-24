import React from "react";
import {
  MapPin,
  Calendar,
  Mail,
  User as UserIcon,
  Pencil,
  Image as ImageIcon,
} from "lucide-react";

const ProfileAllTab = ({ user, posts = [], isOwnProfile = true, children }) => {
  // জন্মতারিখ সুন্দরভাবে ফরম্যাট করার হেল্পার
  const formattedBirthDate = user?.birthDate
    ? new Date(user.birthDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-left">
      {/* বাম কলাম (৫ কলাম জায়গা নেবে): Personal Details কার্ড */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-900">
              Personal details
            </h2>
            {isOwnProfile && (
              <button
                type="button"
                title="Edit details"
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="space-y-3 text-sm text-gray-700">
            {/* ঠিকানা */}
            {user?.address?.addressText && (
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                <span>
                  Lives in{" "}
                  <strong className="font-semibold text-gray-900">
                    {user.address.addressText}
                  </strong>
                </span>
              </div>
            )}

            {/* জন্মতারিখ */}
            {formattedBirthDate && (
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                <span>{formattedBirthDate}</span>
              </div>
            )}

            {/* জেন্ডার */}
            {user?.gender && (
              <div className="flex items-center gap-2.5">
                <UserIcon className="w-4 h-4 text-gray-400 shrink-0" />
                <span>{user.gender}</span>
              </div>
            )}

            {/* ইমেইল */}
            {user?.email && (
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ডান কলাম (৭ কলাম জায়গা নেবে): পোস্ট তৈরি ও ইউজারের সব পোস্ট */}
      <div className="lg:col-span-7 space-y-4">
        {/* ছবির মতো "What's on your mind?" বক্স (শুধু নিজের প্রোফাইলে দেখাবে) */}
        {isOwnProfile && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <img
                src={user?.profilePic || "/default-avatar.png"}
                alt={user?.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/default-avatar.png";
                }}
                className="w-10 h-10 rounded-full object-cover border border-gray-100 shrink-0"
              />
              <button
                type="button"
                className="flex-1 text-left px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-500 text-sm rounded-full transition-colors"
              >
                What&apos;s on your mind?
              </button>
              <button
                type="button"
                title="Add Photo/Video"
                className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ডানপাশে ইউজারের নিজের সব পোস্ট রেন্ডার হবে */}
        {children}
      </div>
    </div>
  );
};

export default ProfileAllTab;
