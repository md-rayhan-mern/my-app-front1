import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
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
import {
  sendFriendRequest,
  acceptFriendRequest,
  removeFriendship,
} from "../friendsSlice";

const FriendCard = ({ item }) => {
  //console.log(item);

  const dispatch = useDispatch();
  const { sentRequests } = useSelector((state) => state.friendship);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  // ✅ ১. ডেটা নরমালাইজেশন (friend অবজেক্ট বা সরাসরি user অবজেক্ট দুটোই সাপোর্ট করবে)
  const userData = item?.friend ? item.friend : item;
  const targetUserId = userData?._id;
  // ✅ ২. স্ট্যাটাস নির্ধারণ ('friend' | 'request' | 'suggestion')
  let cardStatus = "suggestion";
  if (item?.friendshipStatus === "friends" || item?.status === "accepted") {
    cardStatus = "friend";
  } else if (
    item?.friendshipStatus === "request_received" ||
    item?.status === "pending"
  ) {
    cardStatus = "request";
  }

  // ✅ ৩. রিকোয়েস্ট পাঠানো হয়েছে কি না চেক করা
  const isRequestSent =
    item?.friendshipStatus === "request_sent" ||
    sentRequests?.includes(targetUserId);

  // মেনুর বাইরে ক্লিক করলে মেনু বন্ধ করার জন্য (আপনার আগের কোড)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ ৪. Redux অ্যাকশন হ্যান্ডলারগুলো
  const onAddFriend = () => {
    if (isRequestSent) {
      dispatch(removeFriendship(targetUserId)); // রিকোয়েস্ট ক্যানসেল করবে
    } else {
      dispatch(sendFriendRequest(targetUserId)); // নতুন রিকোয়েস্ট পাঠাবে
    }
  };

  const onRemove = () => {
    dispatch(removeFriendship(targetUserId));
  };

  const onConfirm = () => {
    dispatch(acceptFriendRequest(targetUserId));
  };
  return (
    <div className="flex items-center justify-between p-2.5 rounded-xl border border-gray-200 hover:shadow-md transition-shadow bg-white">
      {/* বাম পাশ: প্রোফাইল ছবি ও নাম (আপনার ডিজাইন হুবহু রাখা হয়েছে) */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative flex-shrink-0">
          <img
            src={userData?.profilePic || "/default-avatar.png"}
            alt={userData?.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/default-avatar.png";
            }}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border border-gray-100"
          />
          {userData?.isOnline && (
            <span className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="text-gray-900 text-sm font-semibold truncate hover:underline cursor-pointer">
            {userData?.name}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5 truncate">
            {userData?.address?.addressText ||
              `${userData?.friendsCount || 0} friends`}
          </p>

          {/* মোবাইল ভিউ অ্যাকশন বাটন (আপনার ডিজাইন হুবহু রাখা হয়েছে) */}
          <div className="flex items-center gap-1.5 mt-1.5 sm:hidden">
            {cardStatus === "request" && (
              <>
                <button
                  onClick={onConfirm}
                  className="px-2.5 py-1 text-[11px] rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  Confirm
                </button>
                <button
                  onClick={onRemove}
                  className="px-2.5 py-1 text-[11px] bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-md"
                >
                  Delete
                </button>
              </>
            )}

            {cardStatus === "suggestion" && (
              <button
                onClick={onAddFriend}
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

      {/* ডেস্কটপ ভিউ অ্যাকশন বাটন (আপনার ডিজাইন ও থ্রি-ডট মেনু হুবহু রাখা হয়েছে) */}
      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
        {cardStatus === "friend" && (
          <>
            <button className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Message</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                title="আরও অপশন"
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-1.5 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onRemove();
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                    Unfriend
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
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

        {cardStatus === "request" && (
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={onConfirm}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-1"
            >
              <UserCheck className="w-3.5 h-3.5" /> Confirm
            </button>
            <button
              onClick={onRemove}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 flex items-center justify-center gap-1"
            >
              <UserX className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        )}

        {cardStatus === "suggestion" && (
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={onAddFriend}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 ${
                isRequestSent
                  ? "bg-gray-200 text-gray-800"
                  : "bg-blue-50 text-blue-600 hover:bg-blue-100"
              }`}
            >
              {isRequestSent ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Request send
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" /> Add friend
                </>
              )}
            </button>
            {!isRequestSent && (
              <button
                onClick={onRemove}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
              >
                Remove
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default FriendCard;
