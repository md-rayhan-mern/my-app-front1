import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { useSelector } from "react-redux";
import ProfileHeader from "./component/ProfileHeader";

const ProfilePage = () => {
  //URL id identify
  const { id } = useParams();
  // State for tracking which tab is active
  const [activeTab, setActiveTab] = useState("all");
  //Redux store current user Data
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  //identify own Profile
  const isOwnProfile = Boolean(
    isAuthenticated && (!id || String(user?._id) === String(id)),
  );
  // ChildComponent Handle
  const targetUserId = id || user?._id;
  //New profile go to Tab all
  useEffect(() => {
    setActiveTab("all");
  }, [targetUserId]);
  // ২. যতক্ষণ না আইডি পাওয়া যাচ্ছে, চাইল্ড কম্পোনেন্ট রেন্ডার হবে না
  if (!targetUserId) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-400">
        প্রোফাইল লোড হচ্ছে...
      </div>
    );
  }
  return (
    <div className="min-h-[calc(100vh-115px)] lg:min-h-[calc(100vh-80px)] w-full flex items-start justify-center ">
      <div className="max-w-4xl  w-full overflow-hidden text-center">
        {/* Profile header */}
        <ProfileHeader
          targetUserId={targetUserId}
          isOwnProfile={isOwnProfile}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>
    </div>
  );
};

export default ProfilePage;
