import React, { useState, useRef } from "react";
import {
  Image,
  Video,
  Globe,
  Users,
  Lock,
  X,
  Smile,
  ChevronDown,
  Loader2,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  createNewPost,
  addRealTimePost,
  clearPostError,
} from "../feed/feedSlice";

const CreatePost = ({ currentUser, onSuccess, isModal = false }) => {
  // Form states (according to your schema)
  const [content, setContent] = useState("");
  const [privacy, setPrivacy] = useState("friends"); // default: "friends"
  const [mediaFiles, setMediaFiles] = useState([]); // { file, previewUrl, type }
  const [showPrivacyMenu, setShowPrivacyMenu] = useState(false);

  const dispatch = useDispatch();
  const { isSubmitting } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);

  //console.log(isSubmitting);

  const fileInputRef = useRef(null);

  // Privacy options (according to the enum in your schema)
  const privacyOptions = [
    {
      value: "public",
      label: "Public",
      desc: "Anyone on or off the app",
      icon: Globe,
    },
    {
      value: "friends",
      label: "Friends",
      desc: "Your friends on the app",
      icon: Users,
    },
    {
      value: "only_me",
      label: "Only me",
      desc: "Only visible to you",
      icon: Lock,
    },
  ];

  const selectedPrivacy = privacyOptions.find((opt) => opt.value === privacy);
  const PrivacyIcon = selectedPrivacy?.icon || Users;

  // Image and Video Selection and Preview Handler
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const newMedia = files
      .map((file) => {
        const isVideo = file.type.startsWith("video/");
        const isImage = file.type.startsWith("image/");
        if (!isImage && !isVideo) return null;

        return {
          file,
          previewUrl: URL.createObjectURL(file),
          type: isVideo ? "video" : "image", // According to the enum in your schema
        };
      })
      .filter(Boolean);

    setMediaFiles((prev) => [...prev, ...newMedia]);
    e.target.value = ""; // To allow for the option of selecting the same file again
  };

  // Function to remove specific media
  const removeMedia = (indexToRemove) => {
    setMediaFiles((prev) => {
      const updated = prev.filter((_, index) => index !== indexToRemove);
      // Releasing object URLs to prevent memory leaks
      URL.revokeObjectURL(prev[indexToRemove].previewUrl);
      return updated;
    });
  };

  // Form submit handler (creates FormData and sends it to the parent or Redux)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && mediaFiles.length === 0) {
      toast.error("Write something or add a photo/video to post!");
      return;
    }

    const formData = new FormData();
    formData.append("content", content.trim());
    formData.append("privacy", privacy);
    //console.log(formData);

    // Multiple files are being appended under the name 'media' (for a Multer array)
    mediaFiles.forEach((item) => {
      formData.append("media", item.file);
    });

    //Dispatch
    // for (let [key, value] of formData.entries()) {
    //   console.log(key, value);
    // }
    try {
      await dispatch(createNewPost(formData)).unwrap();

      toast.success("Post shared successfully!");

      // Form resets upon successful submission
      setContent("");
      mediaFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setMediaFiles([]);
      // To close the pop-up modal
      if (onSuccess) onSuccess();
    } catch (error) {
      console.log(error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "There was an issue creating the post!",
      );
    }
  };

  const isPostDisabled =
    (!content.trim() && mediaFiles.length === 0) || isSubmitting;

  return (
    <div
      className={
        isModal ? "w-full" : "w-full max-w-2xl mx-auto px-0 py-4 bg-transparent"
      }
    >
      <div
        className={`relative w-full p-3 sm:p-4 bg-white overflow-hidden ${
          isModal
            ? "rounded-2xl"
            : "p-4 sm:p-6 rounded-none md:rounded-2xl shadow-sm border-y md:border border-gray-200/80"
        }`}
      >
        {/* Full-card spinner overlay during upload (prevents duplicate clicks) */}
        {isSubmitting && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] z-50 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="text-sm font-semibold text-gray-800">
              Your post is being uploaded; please wait....
            </p>
          </div>
        )}
        {/* Header: User Info and Privacy Selector*/}
        <div className="p-4 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            <img
              src={user?.profilePic}
              alt={user?.name || "User"}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/default-avatar.png";
              }}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-blue-50"
            />
            <div>
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base leading-tight">
                {user?.name || "Your Name"}
              </h3>

              {/* প্রাইভেসি ড্রপডাউন বাটন */}
              <div className="relative mt-1">
                <button
                  type="button"
                  onClick={() => setShowPrivacyMenu(!showPrivacyMenu)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100 hover:bg-gray-200/80 text-gray-700 text-xs font-medium transition-colors"
                >
                  <PrivacyIcon className="w-3.5 h-3.5 text-gray-600" />
                  <span>{selectedPrivacy?.label}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </button>

                {/* প্রাইভেসি মেনু */}
                {showPrivacyMenu && (
                  <div className="absolute left-0 mt-1.5 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-30">
                    {privacyOptions.map((option) => {
                      const Icon = option.icon;
                      const isSelected = privacy === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setPrivacy(option.value);
                            setShowPrivacyMenu(false);
                          }}
                          className={`w-full px-3 py-2 flex items-start gap-2.5 text-left hover:bg-gray-50 transition-colors ${
                            isSelected ? "bg-blue-50/60" : ""
                          }`}
                        >
                          <div
                            className={`p-1.5 rounded-full mt-0.5 ${
                              isSelected
                                ? "bg-blue-100 text-blue-600"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p
                              className={`text-xs font-semibold ${
                                isSelected ? "text-blue-600" : "text-gray-800"
                              }`}
                            >
                              {option.label}
                            </p>
                            <p className="text-[11px] text-gray-500">
                              {option.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ক্যারেক্টার কাউন্টার (স্কিমার maxlength: 5000 অনুযায়ী) */}
          <span
            className={`text-xs font-medium ${
              content.length > 4800 ? "text-red-500" : "text-gray-400"
            }`}
          >
            {content.length}/5000
          </span>
        </div>

        {/* ফর্ম বডি */}
        <form onSubmit={handleSubmit}>
          <div className="p-4">
            {/* টেক্সট এরিয়া */}
            <textarea
              rows={mediaFiles.length > 0 ? (isModal ? 3 : 4) : isModal ? 6 : 8}
              maxLength={5000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`What's on your mind, ${
                currentUser?.name?.split(" ")[0] || "friend"
              }?`}
              className={`w-full resize-none border-0 focus:ring-0 focus:outline-none text-gray-800 placeholder-gray-400 text-base sm:text-lg leading-relaxed ${
                mediaFiles.length > 0
                  ? "min-h-[90px]"
                  : isModal
                    ? "min-h-[160px]"
                    : "min-h-[220px]"
              }`}
            />

            {/* সিলেক্ট করা ইমেজ ও ভিডিও প্রিভিউ গ্রিড */}
            {mediaFiles.length > 0 && (
              <div className="mt-3 p-2 border border-gray-200 rounded-xl bg-gray-50/50 relative">
                <div
                  className={`grid gap-2 ${
                    mediaFiles.length === 1
                      ? "grid-cols-1"
                      : "grid-cols-2 sm:grid-cols-3"
                  }`}
                >
                  {mediaFiles.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative group rounded-lg overflow-hidden bg-black/5 aspect-video sm:aspect-square max-h-72 flex items-center justify-center border border-gray-200/60"
                    >
                      {item.type === "video" ? (
                        <video
                          src={item.previewUrl}
                          controls
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.previewUrl}
                          alt={`Upload preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {/* মিডিয়া ডিলিট বাটন */}
                      <button
                        type="button"
                        onClick={() => removeMedia(idx)}
                        className="absolute top-2 right-2 p-1.5 bg-gray-900/75 hover:bg-gray-900 text-white rounded-full shadow-md transition-transform active:scale-95"
                        title="Remove media"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* অ্যাকশন বার: অ্যাড টু ইয়োর পোস্ট */}
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/40">
              <span className="text-xs sm:text-sm font-semibold text-gray-700">
                Add to your post
              </span>

              <div className="flex items-center gap-1 sm:gap-2">
                {/* হিডেন ফাইল ইনপুট */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* ফটো/ভিডিও বাটন */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-green-50 text-gray-700 transition-colors"
                  title="Photo/Video"
                >
                  <Image className="w-5 h-5 text-green-600" />
                  <span className="text-xs font-medium hidden sm:inline">
                    Photo/Video
                  </span>
                </button>

                {/* ভিডিও শর্টকাট বাটন */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 text-gray-700 transition-colors"
                  title="Upload Video"
                >
                  <Video className="w-5 h-5 text-rose-500" />
                  <span className="text-xs font-medium hidden sm:inline">
                    Video
                  </span>
                </button>

                {/* ফিলিংস/ইমোজি আইকন */}
                <button
                  type="button"
                  onClick={() => setContent((prev) => prev + " 😊")}
                  className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-500 transition-colors"
                  title="Add Emoji"
                >
                  <Smile className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* সাবমিট বাটন */}
          <div className="px-4 pb-4">
            <button
              type="submit"
              disabled={isPostDisabled}
              className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-sm ${
                isPostDisabled
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white shadow-blue-200"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Posting...</span>
                </>
              ) : (
                <span>Post</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;
