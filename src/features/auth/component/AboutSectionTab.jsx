import React, { useState } from "react";
import {
  Hand,
  Folder,
  MapPin,
  GraduationCap,
  Globe,
  Pencil,
  Briefcase,
  Link as LinkIcon,
  Users,
  Tag,
  Heart,
  Sparkles,
  Plane,
  Phone,
  SquarePen,
} from "lucide-react";

const TABS = [
  { id: "intro", label: "Intro" },
  { id: "category", label: "Category" },
  { id: "personal", label: "Personal details" },
  { id: "links", label: "Links" },
  { id: "communities", label: "Communities" },
  { id: "offers", label: "Offers" },
  { id: "work", label: "Work" },
  { id: "education", label: "Education" },
  { id: "hobbies", label: "Hobbies" },
  { id: "interests", label: "Interests" },
  { id: "travel", label: "Travel" },
  { id: "contact", label: "Contact info" },
];

export default function AboutSectionTab({ user, userId, isOwnProfile }) {
  const [activeTab, setActiveTab] = useState("intro");
  console.log(user);
  console.log(userId);
  console.log(isOwnProfile);

  return (
    <div className="min-h-screen text-[#e4e6eb] flex justify-center items-start font-sans">
      {/* মূল কার্ড কন্টেইনার */}
      <div className="w-full overflow-hidden flex flex-col md:flex-row">
        {/* বামপাশের সাইডবার (মোবাইলে উপরে স্ক্রলযোগ্য ট্যাব বার) */}
        <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-[#3e4042] p-3 md:p-4 shrink-0">
          <h2 className="text-xl font-bold px-2 pb-3 text-[#e4e6eb]">About</h2>

          <nav
            role="tablist"
            className="flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 md:py-2.5 text-[15px] font-semibold rounded-full md:rounded-md text-left whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#2d88ff]/15 text-[#2d88ff]"
                      : "bg-[#3a3b3c] md:bg-transparent text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ডানপাশের কন্টেন্ট এরিয়া */}
        <main className="flex-1 p-4 sm:p-6 min-h-[380px] md:min-h-[480px] relative flex flex-col justify-between">
          <div>
            {/* 1. Intro Tab */}
            {activeTab === "intro" && (
              <div className="space-y-6 animate-fadeIn">
                {/* Bio Section */}
                <div>
                  <h3 className="text-[17px] font-bold mb-4 text-[#e4e6eb]">
                    Bio
                  </h3>
                  <div className="flex items-start justify-between gap-4">
                    {(isOwnProfile || user?.bio) && (
                      <div className="flex items-start gap-3 text-[15px] leading-snug text-left sm:text-center">
                        <Hand className="w-5 h-5 text-[#b0b3b8] shrink-0 mt-0.5" />
                        {user?.bio || "Create your short description.."}
                      </div>
                    )}

                    <div className="flex items-center gap-2 shrink-0">
                      <span title="Public" className="p-2 text-[#b0b3b8]">
                        <Globe className="w-4 h-4" />
                      </span>
                      <button
                        title="Edit Bio"
                        className="p-2 rounded-full text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Pinned details Section */}
                <div>
                  <h3 className="text-[16px] font-bold mb-4 text-[#e4e6eb]">
                    Pinned details
                  </h3>
                  <div className="flex items-start sm:items-center justify-between gap-4">
                    {(isOwnProfile ||
                      user?.address?.addressText ||
                      user?.city) && (
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[15px]">
                        <span className="inline-flex items-center gap-2">
                          <Folder className="w-4 h-4 text-[#b0b3b8]" />
                          Software
                        </span>
                        <span className="text-[#b0b3b8]">•</span>
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#b0b3b8]" />
                          {user?.address?.addressText
                            ? `Lives in ${user.address.addressText}`
                            : user?.city
                              ? `Lives in ${user.city}`
                              : "Add your current city or address"}
                        </span>
                        <span className="text-[#b0b3b8]">•</span>
                        <span className="inline-flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-[#b0b3b8]" />
                          Balia High School
                        </span>
                      </div>
                    )}

                    <button
                      title="Edit Pinned details"
                      className="p-2 rounded-full text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb] transition-colors shrink-0 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Category Tab */}
            {activeTab === "category" && (
              <div>
                <h3 className="text-[17px] font-bold mb-4">Category</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[15px]">
                    <Folder className="w-5 h-5 text-[#b0b3b8]" />
                    <span>Software</span>
                  </div>
                  <button className="p-2 rounded-full text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb] cursor-pointer">
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 3. Personal Details Tab */}
            {activeTab === "personal" && (
              <div>
                <h3 className="text-[17px] font-bold mb-4">Personal details</h3>
                <div className="flex items-center justify-between">
                  {(isOwnProfile ||
                    user?.address?.addressText ||
                    user?.city) && (
                    <p className="text-xs text-gray-500 flex items-center justify-center sm:justify-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>
                        {user?.address?.addressText
                          ? `Lives in ${user.address.addressText}`
                          : user?.city
                            ? `Lives in ${user.city}`
                            : "Add your current city or address"}
                      </span>
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#b0b3b8]" />
                    <button className="p-2 rounded-full text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb] cursor-pointer">
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Work Tab */}
            {activeTab === "work" && (
              <div>
                <h3 className="text-[17px] font-bold mb-4">Work</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[15px]">
                    <Briefcase className="w-5 h-5 text-[#b0b3b8]" />
                    <span>Professional Web Designer & Developer</span>
                  </div>
                  <button className="p-2 rounded-full text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb] cursor-pointer">
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 5. Education Tab */}
            {activeTab === "education" && (
              <div>
                <h3 className="text-[17px] font-bold mb-4">Education</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[15px]">
                    <GraduationCap className="w-5 h-5 text-[#b0b3b8]" />
                    <span>
                      Studied at <strong>Balia High School</strong>
                    </span>
                  </div>
                  <button className="p-2 rounded-full text-[#b0b3b8] hover:bg-[#3a3b3c] hover:text-[#e4e6eb] cursor-pointer">
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* অন্যান্য খালি ট্যাবগুলোর জন্য ডাইনামিক ভিউ */}
            {[
              "links",
              "communities",
              "offers",
              "hobbies",
              "interests",
              "travel",
              "contact",
            ].includes(activeTab) && (
              <div>
                <h3 className="text-[17px] font-bold mb-4 capitalize">
                  {TABS.find((t) => t.id === activeTab)?.label}
                </h3>
                <div className="flex items-center gap-3 text-[#b0b3b8] text-[15px]">
                  {activeTab === "links" && <LinkIcon className="w-5 h-5" />}
                  {activeTab === "communities" && <Users className="w-5 h-5" />}
                  {activeTab === "offers" && <Tag className="w-5 h-5" />}
                  {activeTab === "hobbies" && <Heart className="w-5 h-5" />}
                  {activeTab === "interests" && (
                    <Sparkles className="w-5 h-5" />
                  )}
                  {activeTab === "travel" && <Plane className="w-5 h-5" />}
                  {activeTab === "contact" && <Phone className="w-5 h-5" />}
                  <span>No information added yet.</span>
                </div>
              </div>
            )}
          </div>

          {/* ডানপাশের নিচের ফ্লোটিং বাটন (ইমেজের নিচের ডান কোণার আইকনের মতো) */}
          <div className="flex justify-end mt-6">
            <button
              title="Quick Edit"
              className="w-10 h-10 rounded-full bg-[#3a3b3c] hover:bg-[#4e4f50] text-[#e4e6eb] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            >
              <SquarePen className="w-5 h-5" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
