import { useEffect } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useDebounce } from "../../../hooks/useDebounce.js";
import { searchUsersThunk, clearSearchResults } from "../friendsSlice.js";
import { SEARCH_FILTERS } from "../../../constants/socialConstants.js";

const SerchBox = ({ searchQuery, setSearchQuery, activeTab }) => {
  const dispatch = useDispatch();
  const { searchLoading } = useSelector((state) => state.friendship);
  const debouncedQuery = useDebounce(searchQuery, 500);

  // ট্যাব অনুযায়ী ফিল্টার নির্ধারণ
  const getSearchFilter = () => {
    if (activeTab === "friends") return SEARCH_FILTERS.FRIENDS;
    if (activeTab === "suggestions") return SEARCH_FILTERS.NON_FRIENDS;
    return SEARCH_FILTERS.ALL;
  };

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      dispatch(clearSearchResults());
      return;
    }

    dispatch(
      searchUsersThunk({
        query: trimmed,
        filter: getSearchFilter(),
        page: 1,
        limit: 12,
      }),
    );
  }, [debouncedQuery, activeTab, dispatch]);

  const handleClear = () => {
    setSearchQuery("");
    dispatch(clearSearchResults());
  };
  return (
    <div className="relative w-full sm:w-72">
      <Search className="w-5 h-5 text-gray-700 absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        type="text"
        placeholder={
          activeTab === "friends"
            ? "Find your friend..."
            : "Find new friends..."
        }
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full pl-10 pr-9 py-2  focus:bg-white/80 text-gray-900 placeholder-gray-500 border border-transparent focus:border-blue-500 rounded-full text-sm outline-none transition-all"
      />

      {/* ডানপাশে লোডিং স্পিনার অথবা ক্লিয়ার (X) বাটন */}
      {searchLoading ? (
        <Loader2 className="w-4 h-4 text-blue-500 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
      ) : (
        searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            className="text-gray-400 hover:text-gray-600 absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4" />
          </button>
        )
      )}
    </div>
  );
};

export default SerchBox;
