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
  Loader2,
} from "lucide-react";
import {
  sendFriendRequest,
  acceptFriendRequest,
  removeFriendship,
} from "../friendsSlice";
import { FRIENDSHIP_STATUS } from "../../../constants/socialConstants.js";

const FriendCard = ({ item, isNearBottom = false }) => {
  const dispatch = useDispatch();
  // [UPDATED] স্লাইস থেকে actionLoadingId নেওয়া হয়েছে
  const { sentRequests, actionLoadingId } = useSelector(
    (state) => state.friendship,
  );
  //console.log(item);

  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  // 1. Data normalization (will support both 'friend' objects and direct 'user' objects)
  const userData = item?.friend ? item.friend : item;
  console.log(userData);

  const targetUserId = userData?._id;
  // এই নির্দিষ্ট কার্ডটির কোনো অ্যাকশন চলছে কি না তা চেক করা
  const isActionLoading = actionLoadingId === targetUserId;
  // 2. Status determination ('friend' | 'request' | 'suggestion')
  let cardStatus = "suggestion";
  if (
    item?.friendshipStatus === FRIENDSHIP_STATUS.FRIENDS || // সার্চ বা সাজেশন লিস্ট থেকে এলে
    item?.status === FRIENDSHIP_STATUS.ACCEPTED // ফ্রেন্ড লিস্ট (All Friends) থেকে এলে
  ) {
    cardStatus = "friend";
  } else if (
    item?.friendshipStatus === FRIENDSHIP_STATUS.REQUEST_RECEIVED || // সার্চ বা সাজেশন লিস্ট থেকে এলে
    item?.status === FRIENDSHIP_STATUS.PENDING // পেন্ডিং রিকোয়েস্ট (Friend Request) ট্যাব থেকে এলে
  ) {
    cardStatus = "request";
  }

  // 3. Checking whether the request has been sent
  const isRequestSent =
    item?.friendshipStatus === FRIENDSHIP_STATUS.REQUEST_SENT || // রিকোয়েস্ট পাঠানো থাকলে
    sentRequests?.includes(targetUserId); // এই সেশনে মাত্র রিকোয়েস্ট পাঠালে
  // To close the menu when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 4. Redux Action Handlers (লোডিং অবস্থায় ডাবল ক্লিক ব্লক করা হয়েছে)
  const onAddFriend = () => {
    if (isActionLoading) return;
    if (isRequestSent) {
      dispatch(removeFriendship(targetUserId));
    } else {
      dispatch(sendFriendRequest(targetUserId));
    }
  };

  const onRemove = () => {
    if (isActionLoading) return;
    dispatch(removeFriendship(targetUserId));
  };

  const onConfirm = () => {
    if (isActionLoading) return;
    dispatch(acceptFriendRequest(targetUserId));
  };
  return (
    <div
      className={`flex items-center justify-between p-2.5 rounded-xl border border-gray-200 hover:shadow-md transition-shadow bg-white ${
        showMenu ? "relative z-30" : "relative z-0"
      }`}
    >
      {/* Left side: Profile picture and name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative flex-shrink-0">
          <img
            src={userData?.profilePic || "/default-avatar.png"}
            alt={userData?.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/default-avatar.png";
            }}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border border-gray-100"
          />
          {userData?.isOnline && (
            <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
          )}
        </div>

        {/* Name */}
        <div className="min-w-0 flex-1 text-left">
          <h3 className="text-gray-900 text-sm font-semibold truncate hover:underline cursor-pointer">
            {userData?.name}
          </h3>

          {/* Extra friends or mutualFriends show */}
          {/* Extra friends or mutualFriends show */}
          {userData?.mutualFriendsCount > 0 ? (
            <div
              className="flex items-center gap-1.5 mt-0.5"
              title={userData?.mutualFriends?.map((mf) => mf.name).join(", ")}
            >
              {/* মিউচুয়াল ফ্রেন্ডদের সর্বোচ্চ ৩টি ছোট ছবি */}
              {userData?.mutualFriends?.length > 0 && (
                <div className="flex -space-x-1.5 overflow-hidden flex-shrink-0">
                  {userData.mutualFriends.slice(0, 3).map((mf) => (
                    <img
                      key={mf._id}
                      src={mf.profilePic || "/default-avatar.png"}
                      alt={mf.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/default-avatar.png";
                      }}
                      className="w-4 h-4 rounded-full object-cover ring-1 ring-white"
                    />
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-500 truncate">
                {userData.mutualFriendsCount} mutual friends
              </p>
            </div>
          ) : (
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              {userData?.friendsCount || 0} friends
            </p>
          )}

          {/* Mobile View Action Button */}
          <div className="flex items-center gap-1.5 mt-1.5 sm:hidden">
            {cardStatus === "request" && (
              <>
                <button
                  onClick={onConfirm}
                  disabled={isActionLoading}
                  className="flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {isActionLoading && (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  )}
                  Confirm
                </button>
                <button
                  onClick={onRemove}
                  disabled={isActionLoading}
                  className="px-2.5 py-1 text-[11px] bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-md"
                >
                  Delete
                </button>
              </>
            )}

            {cardStatus === "suggestion" && (
              <>
                <button
                  onClick={onAddFriend}
                  disabled={isActionLoading}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1 ${
                    isRequestSent
                      ? "bg-gray-200 text-gray-800"
                      : "bg-blue-50 text-blue-600"
                  }`}
                >
                  {isActionLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isRequestSent ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Request Sent
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" /> Add Friend
                    </>
                  )}
                </button>
                {!isRequestSent && (
                  <button
                    onClick={onRemove}
                    disabled={isActionLoading}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700"
                  >
                    Remove
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Desktop View Action Button */}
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
                disabled={isActionLoading}
                title="more options"
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {isActionLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                ) : (
                  <MoreHorizontal className="w-4 h-4" />
                )}
              </button>

              {showMenu && (
                <div
                  className={`absolute right-0 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-30 ${
                    isNearBottom ? "bottom-full mb-1.5" : "top-full mt-1.5"
                  }`}
                >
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
              disabled={isActionLoading}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-1"
            >
              {isActionLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <UserCheck className="w-3.5 h-3.5" />
              )}
              Confirm
            </button>
            <button
              onClick={onRemove}
              disabled={isActionLoading}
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
              disabled={isActionLoading}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 ${
                isRequestSent
                  ? "bg-gray-200 text-gray-800"
                  : "bg-blue-50 text-blue-600 hover:bg-blue-100"
              }`}
            >
              {isActionLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isRequestSent ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Request Sent
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" /> Add Friend
                </>
              )}
            </button>
            {!isRequestSent && (
              <button
                onClick={onRemove}
                disabled={isActionLoading}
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
