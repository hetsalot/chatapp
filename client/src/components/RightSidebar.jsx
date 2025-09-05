import React, { useContext, useState, useEffect } from "react";
import assets from "../assets/assets";
import { ChatContext } from "../../context/ChatContext";
import { AuthContext } from "../../context/AuthContext";

const RightSidebar = () => {
  // ✅ FIXED: Use ChatContext instead of props
  const { selectedUser, messages } = useContext(ChatContext);
  const { logout, onlineUsers = [] } = useContext(AuthContext);

  const [mediaFiles, setMediaFiles] = useState([]);

  // ✅ FIXED: Extract media files from real messages
  useEffect(() => {
    if (messages && messages.length > 0) {
      const imageMessages = messages.filter((msg) => msg.image);
      setMediaFiles(imageMessages.map((msg) => msg.image));
    } else {
      setMediaFiles([]);
    }
  }, [messages]);

  return (
    selectedUser && (
      <div
        className={`bg-[#8185b2]/10 text-white w-full relative overflow-y-scroll ${
          selectedUser ? "max-md:hidden" : ""
        }`}
      >
        <div className="pt-16 flex flex-col items-center gap-2 text-xs font-light mx-auto">
          <img
            src={selectedUser?.profilePic || assets.avatar_icon}
            alt=""
            className="w-28 aspect-[1/1] rounded-full"
          />
          <h1 className="px-10 text-xl font-medium mx-auto flex items-center gap-2">
            {/* ✅ FIXED: Show online status based on actual online users */}
            <p
              className={`w-2 h-2 rounded-full ${
                onlineUsers.includes(selectedUser._id)
                  ? "bg-green-500"
                  : "bg-gray-400"
              }`}
            ></p>
            {selectedUser.fullName}
          </h1>
          <p className="px-10 margin-auto">{selectedUser.bio}</p>
        </div>

        <hr className="border-[#ffffff50] my-4" />

        <div className="px-5 text-xs">
          <p>Media</p>
          <div className="mt-2 max-h-[200px] overflow-y-scroll grid grid-cols-2 gap-4 opacity-80">
            {/* ✅ FIXED: Use real media files from messages */}
            {mediaFiles.length === 0 ? (
              <p className="text-gray-400 col-span-2 text-center py-4">
                No media shared yet
              </p>
            ) : (
              mediaFiles.map((url, index) => (
                <div
                  key={index}
                  onClick={() => {
                    window.open(url);
                  }}
                  className="cursor-pointer rounded hover:opacity-80 transition-opacity"
                >
                  <img
                    src={url}
                    alt=""
                    className="h-full w-full object-cover rounded-md"
                  />
                </div>
              ))
            )}
          </div>
        </div>

        {/* ✅ FIXED: Use actual logout function */}
        <button
          onClick={logout}
          className="absolute bottom-5 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-400 to-violet-600 text-white border-none text-sm font-light py-2 px-20 rounded-full cursor-pointer hover:from-purple-500 hover:to-violet-700 transition-all"
        >
          Logout
        </button>
      </div>
    )
  );
};

export default RightSidebar;
