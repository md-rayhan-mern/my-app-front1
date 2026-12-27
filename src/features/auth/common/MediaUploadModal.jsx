import { useState, useRef, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import Cropper from "react-easy-crop";
import {
  X,
  Upload,
  Image as ImageIcon,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { getCroppedImg } from "../../../utils/cropImage/cropImage.js";
import toast from "react-hot-toast";
import {
  updateCoverPhoto,
  updateProfilePic,
  clearAuthStatus,
} from "../authSlice.js";

export const MediaUploadModal = ({ isOpen, onClose, uploadType }) => {
  // uploadType হবে "profile" অথবা "cover"
  const dispatch = useDispatch();
  const { user, mediaLoading, message, error } = useSelector(
    (state) => state.auth,
  );

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const fileInputRef = useRef(null);
  const closeTimerRef = useRef(null);
  const isProfile = uploadType === "profile";

  // ক্রপ ও জুমের স্টেট
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  // ১. ফাইল সিলেক্ট করলে প্রিভিউ তৈরি করা
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file!");
      return;
    }

    setSelectedFile(file);
    setCrop({ x: 0, y: 0 }); // ✅ নতুন যোগ করুন
    setZoom(1); // ✅ নতুন যোগ করুন
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  // ✅ নতুন ফাংশন যোগ করুন: ক্রপ এরিয়া সেভ রাখার জন্য
  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // ২. মেমোরি লিক এড়াতে পুরনো previewUrl পরিষ্কার করা
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // কম্পোনেন্ট আনমাউন্ট হলে টাইমারটি মুছে ফেলা (১০০% মেমোরি সেফ)
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // ✅ ৩. মোডাল ওপেন হওয়ার সাথে সাথে আগের জমে থাকা পুরনো message/error মুছে ফেলা (সবার আগে চলবে)
  useEffect(() => {
    if (isOpen) {
      dispatch(clearAuthStatus());
    }
  }, [isOpen, dispatch]);

  // ✅ ৪. শুধুমাত্র এই মোডাল খোলা থাকা অবস্থায় নতুন message বা error এলে টোস্ট দেখানো
  useEffect(() => {
    if (message && isOpen) {
      toast.success(message);
      dispatch(clearAuthStatus());
      handleClose();
    }
    if (error && isOpen) {
      toast.error(error);
      dispatch(clearAuthStatus());
    }
  }, [message, error, isOpen, dispatch]);
  // ৪. পপআপ বন্ধ ও স্টেট রিসেট করার ফাংশন
  const handleClose = () => {
    if (mediaLoading || isClosing) return; // আপলোড চলাকালীন বন্ধ হবে না
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setIsClosing(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      setZoom(1); // ✅ নতুন যোগ করুন
      setCrop({ x: 0, y: 0 }); // ✅ নতুন যোগ করুন
      onClose();
    }, 200);
  };

  // ৫. ব্যাকএন্ডে ছবি আপলোড সাবমিট করা
  const handleUpload = async () => {
    if (!selectedFile || !previewUrl || !croppedAreaPixels) {
      toast.error("Please select an image first!");
      return;
    }

    try {
      // ✅ ১. জুম ও ক্রপ করা অংশ থেকে নতুন ফাইল তৈরি করা
      const croppedFile = await getCroppedImg(
        previewUrl,
        croppedAreaPixels,
        selectedFile.name,
      );

      // ✅ ২. আগের selectedFile এর বদলে croppedFile পাঠানো
      const formData = new FormData();
      if (isProfile) {
        formData.append("profilePic", croppedFile);
        dispatch(updateProfilePic(formData));
      } else {
        formData.append("coverPhoto", croppedFile);
        dispatch(updateCoverPhoto(formData));
      }
    } catch (err) {
      toast.error("Failed to crop image!");
    }
  };

  if (!isOpen) return null;

  // বর্তমানে কোন ছবিটি প্রিভিউতে দেখাবে (নতুন সিলেক্ট করা ছবি নাকি ইউজারের আগের ছবি)
  const displayImage =
    previewUrl || (isProfile ? user?.profilePic : user?.coverPhoto);

  return (
    <div
      onClick={handleClose}
      className={`fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 overflow-y-auto bg-black/70 backdrop-blur-xs p-4 transition-opacity duration-200 ${
        isClosing ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg bg-[#242526] border border-[#3E4042] rounded-xl shadow-2xl overflow-hidden text-white ${
          isClosing ? "animate-modal-close" : "animate-modal-pop"
        }`}
      >
        {/* পপআপ হেডার */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#3E4042]">
          <h3 className="text-lg font-bold text-[#E4E6EB]">
            {isProfile ? "Update profile picture" : "Update cover photo"}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            disabled={mediaLoading}
            className="p-1.5 rounded-full bg-[#3A3B3C] hover:bg-[#4E4F50] text-[#B0B3B8] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* পপআপ বডি (ইমেজ প্রিভিউ ও সিলেক্ট বাটন) */}
        <div className="p-5 flex flex-col items-center">
          {/* হিডেন ফাইল ইনপুট */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />

          {/* ইমেজ প্রিভিউ এরিয়া */}
          {previewUrl ? (
            <div className="w-full flex flex-col items-center">
              <div className="relative w-full h-64 sm:h-72 bg-[#18191A] rounded-xl overflow-hidden">
                <Cropper
                  image={previewUrl}
                  crop={crop}
                  zoom={zoom}
                  aspect={isProfile ? 1 : 16 / 9}
                  cropShape={isProfile ? "round" : "rect"}
                  showGrid={!isProfile}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>

              {/* জুম কন্ট্রোল স্লাইডার */}
              <div className="w-full max-w-xs flex items-center gap-3 mt-4">
                <ZoomOut className="w-4 h-4 text-[#B0B3B8]" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  disabled={mediaLoading}
                  className="w-full accent-[#2D88FF] cursor-pointer"
                />
                <ZoomIn className="w-4 h-4 text-[#B0B3B8]" />
              </div>
            </div>
          ) : (
            <div
              onClick={() => !mediaLoading && fileInputRef.current?.click()}
              className={`relative overflow-hidden border-2 border-dashed border-[#4E4F50] hover:border-[#2D88FF] bg-[#18191A] flex items-center justify-center cursor-pointer transition-colors ${
                isProfile ? "w-48 h-48 rounded-full" : "w-full h-52 rounded-xl"
              }`}
            >
              {displayImage ? (
                <img
                  src={displayImage}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-[#B0B3B8] p-4 text-center">
                  <ImageIcon className="w-10 h-10 mb-2 text-[#2D88FF]" />
                  <span className="text-sm font-medium">
                    Click to select a photo
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ছবি পরিবর্তনের বাটন */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={mediaLoading}
            className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2D88FF]/15 hover:bg-[#2D88FF]/25 text-[#2D88FF] font-semibold text-sm transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {selectedFile ? "Choose another photo" : "Upload photo"}
          </button>
        </div>

        {/* পপআপ ফুটার (Cancel ও Save বাটন) */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-[#3E4042] bg-[#1C1D1E]">
          <button
            type="button"
            onClick={handleClose}
            disabled={mediaLoading}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-[#B0B3B8] hover:bg-[#3A3B3C] transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || mediaLoading}
            className={`px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors ${
              !selectedFile || mediaLoading
                ? "bg-[#3A3B3C] text-[#76787A] cursor-not-allowed"
                : "bg-[#2374E1] hover:bg-[#3982E4] text-white cursor-pointer"
            }`}
          >
            {mediaLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mediaLoading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};
