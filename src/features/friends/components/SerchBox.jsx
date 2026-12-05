import { useState } from "react";
import { Search } from "lucide-react";

const SerchBox = () => {
  const [searchQuery, setSearchQuery] = useState("");
  return (
    <div className="relative w-full sm:w-72">
      <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        type="text"
        placeholder="বন্ধু খুঁজুন..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full pl-10 pr-4 py-2 bg-gray-100 focus:bg-white border border-transparent focus:border-blue-500 rounded-full text-sm outline-none transition-all"
      />
    </div>
  );
};

export default SerchBox;
