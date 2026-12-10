import { useState, useRef, useEffect } from "react";
import {
  UserPlus,
  UserCheck,
  UserX,
  MessageCircle,
  MoreHorizontal,
  Check,
  UserMinus,
  Ban,
} from "lucide-react";

const FriendCard = ({ user }) => {
  // ১. ড্রপডাউন মেনু খোলা বা বন্ধ রাখার স্টেট
  const [showMenu, setShowMenu] = useState(false);
  const isRequestSent = false; // {sentRequests.includes(user._id)}
  const menuRef = useRef(null);
  // মেনুর বাইরে ক্লিক করলে মেনু বন্ধ করার জন্য
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const onAddFriend = (id) => {
    setSentRequests((prev) =>
      prev.includes(id) ? prev.filter((reqId) => reqId !== id) : [...prev, id],
    );
  };
  const onRemove = (id) => {
    setUsers(user.filter((user) => user.id !== id));
  };
  const onConfirm = (id) => {
    setUsers(
      user.map((user) =>
        user.id === id ? { ...user, status: "friend" } : user,
      ),
    );
  };
  return (
    <div className="flex items-center justify-between p-2.5 rounded-xl border border-gray-200 hover:shadow-md transition-shadow bg-white">
      {/* বাম পাশ: প্রোফাইল ছবি ও নাম */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative flex-shrink-0">
          <img
            src={user.avatar || "/default-avatar.png"}
            alt={user.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/default-avatar.png";
            }}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border border-gray-100"
          />
          {user.isOnline && (
            <span className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className=" text-gray-900 text-sm font-semibold truncate hover:underline cursor-pointer">
            {user.name}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {user.mutualFriends} mutual friends
          </p>

          {/* মোবাইল ভিউ অ্যাকশন বাটন */}
          <div className="flex items-center gap-1.5 mt-1.5 sm:hidden">
            {user.status === "request" && (
              <>
                <button
                  onClick={() => onConfirm(user.id)}
                  className=" px-2.5 py-1 text-[11px] rounded-md bg-blue-600 hover:bg-blue-700 text-white  font-semibold"
                >
                  Confirm
                </button>
                <button
                  onClick={() => onRemove(user.id)}
                  className="px-2.5 py-1 text-[11px] bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-md"
                >
                  Delete
                </button>
              </>
            )}

            {user.status === "suggestion" && (
              <button
                onClick={() => onAddFriend(user.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1 ${
                  isRequestSent
                    ? "bg-gray-200 text-gray-800"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                {isRequestSent ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Request Sent
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" /> Add Friend
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ডেস্কটপ ভিউ অ্যাকশন বাটন */}
      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
        {user.status === "friend" && (
          <>
            <button className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Message</span>
            </button>
            {/* ২. থ্রি-ডট বাটন ও ড্রপডাউন কন্টেইনার */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                title="আরও অপশন"
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {/* ড্রপডাউন মেনু */}
              {showMenu && (
                <div className="absolute right-0 mt-1.5 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onRemove(user.id); // এখন এখানে ক্লিক করলে আনফ্রেন্ড হবে
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                    Unfriend
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      // ভবিষ্যতে ব্লক ফাংশন এখানে যুক্ত করতে পারবেন
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    Block
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {user.status === "request" && (
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => onConfirm(user.id)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white  flex items-center justify-center gap-1"
            >
              <UserCheck className="w-3.5 h-3.5" /> Confirm
            </button>
            <button
              onClick={() => onRemove(user.id)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800  flex items-center justify-center gap-1"
            >
              <UserX className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        )}

        {user.status === "suggestion" && (
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => onAddFriend(user.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 ${
                isRequestSent
                  ? "bg-gray-200 text-gray-800"
                  : "bg-blue-50 text-blue-600 hover:bg-blue-100"
              }`}
            >
              {isRequestSent ? (
                <>
                  <Check className="w-3.5 h-3.5" /> পাঠানো হয়েছে
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" /> অ্যাড ফ্রেন্ড
                </>
              )}
            </button>
            {!isRequestSent && (
              <button
                onClick={() => onRemove(user.id)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
              >
                রিমুভ
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default FriendCard;
