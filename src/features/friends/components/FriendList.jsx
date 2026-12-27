import React, { useState, useEffect } from "react";
import { Users, Loader2 } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import FriendCard from "./FriendCard.jsx";
import SerchBox from "./SerchBox.jsx";
import {
  fetchFriendList,
  fetchFriendSuggestions,
  searchUsersThunk,
  clearSearchResults,
} from "../friendsSlice.js";
import {
  FRIENDSHIP_STATUS,
  SEARCH_FILTERS,
} from "../../../constants/socialConstants.js";
const LIMIT = 12;
const FriendList = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("friends");
  const [searchQuery, setSearchQuery] = useState("");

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
  // console.log(suggestions);
  // console.log(suggestionsMeta);

  // To automatically fetch the friend list and pending requests when the page loads
  useEffect(() => {
    dispatch(
      fetchFriendList({
        status: FRIENDSHIP_STATUS.ACCEPTED,
        page: 1,
        limit: LIMIT,
      }),
    );
    dispatch(
      fetchFriendList({
        status: FRIENDSHIP_STATUS.PENDING,
        page: 1,
        limit: LIMIT,
      }),
    );
    dispatch(
      fetchFriendSuggestions({
        status: FRIENDSHIP_STATUS.PENDING,
        page: 1,
        limit: LIMIT,
      }),
    );
  }, [dispatch]);

  // const requestsCount = friends.filter((u) => u.status === "request").length;
  // console.log(requestsCount);

  const handleLoadFriends = () => {
    setActiveTab("friends");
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

  const handleLoadPendingRequests = () => {
    setActiveTab("requests");
    setSearchQuery("");
    dispatch(clearSearchResults());
    dispatch(
      fetchFriendList({
        status: FRIENDSHIP_STATUS.PENDING,
        page: 1,
        limit: LIMIT,
      }),
    );
  };

  const handleSuggestions = () => {
    setActiveTab("suggestions");
    setSearchQuery("");
    dispatch(clearSearchResults());
    dispatch(fetchFriendSuggestions({ page: 1, limit: LIMIT }));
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
    if (activeTab === "requests") {
      return {
        users: pendingRequests,
        meta: pendingMeta,
        isMoreLoading: moreLoading,
      };
    }
    if (activeTab === "suggestions") {
      return {
        users: suggestions,
        meta: suggestionsMeta,
        isMoreLoading: moreLoading,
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
      const filter =
        activeTab === "friends"
          ? SEARCH_FILTERS.FRIENDS
          : activeTab === "suggestions"
            ? SEARCH_FILTERS.NON_FRIENDS
            : SEARCH_FILTERS.ALL;
      dispatch(
        searchUsersThunk({
          query: searchQuery.trim(),
          filter,
          page: nextPage,
          limit: LIMIT,
        }),
      );
    } else if (activeTab === "requests") {
      dispatch(
        fetchFriendList({
          status: FRIENDSHIP_STATUS.PENDING,
          page: nextPage,
          limit: LIMIT,
        }),
      );
    } else if (activeTab === "suggestions") {
      dispatch(fetchFriendSuggestions({ page: nextPage, limit: LIMIT }));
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

  return (
    <div className="rounded-none md:rounded-2xl bg-gray-100 py-4 px-0 md:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-none md:rounded-xl shadow-sm border border-gray-200 ">
        {/* Header and search bar */}
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="shrink-0">
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-7 h-7 text-blue-600" />
                Friends
              </h1>
              <p className="text-sm text-gray-500 mt-0.5 whitespace-nowrap">
                {friendsMeta?.total ?? friends?.length} Friends are connected.
              </p>
            </div>
            {/*  1. Props were passed to the SearchBox */}
            <SerchBox
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              activeTab={activeTab}
            />
          </div>

          {/* Navigation tab */}
          <div className="flex items-center gap-2 mt-5 overflow-x-auto pb-1">
            <button
              onClick={() => handleLoadFriends()}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                activeTab === "friends"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              All friends ({friendsMeta?.total ?? friends?.length})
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
              {(pendingMeta?.total || pendingRequests?.length) > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {pendingMeta?.total ?? pendingRequests?.length}
                </span>
              )}
            </button>

            <button
              onClick={() => handleSuggestions()}
              className={`px-4 py-2 flex items-center gap-1.5 rounded-full text-sm font-semibold whitespace-nowrap ${
                activeTab === "suggestions"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Suggestions
              {(suggestionsMeta?.total || suggestions?.length) > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {suggestionsMeta?.total ?? suggestions?.length}
                </span>
              )}
            </button>
          </div>
        </div>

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
              <div className="grid grid-cols-1 gap-2.5">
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
};
export default FriendList;
