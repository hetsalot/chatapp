import React, { useContext, useEffect, useState } from "react";
import assets from "../assets/assets.js";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.jsx";
import { ChatContext } from "../../context/ChatContext.jsx";

const Sidebar = () => {
  const {
    getUsers,
    users = [],
    selectedUser,
    setSelectedUser,
    unseenMessages = {},
    setUnseenMessages,
  } = useContext(ChatContext);

  const {
    logout,
    onlineUsers = [],
    user: currentUser,
  } = useContext(AuthContext);

  const [input, setInput] = useState("");
  const navigate = useNavigate();

  // Filter out current user + apply search
  const filteredUsers = users
    .filter((u) => u?._id !== currentUser?._id)
    .filter((u) =>
      (u?.fullName || "").toLowerCase().includes(input.toLowerCase())
    );

  useEffect(() => {
    getUsers();
  }, [onlineUsers, getUsers]);

  return (
    <div
      className={`bg-[#8185b2]/10 h-full px-5 py-3 rounded-r-xl overflow-y-scroll text-white ${
        selectedUser ? "max-md:hidden" : ""
      }`}
    >
      <div className="pb-5">
        <div className="flex justify-between items-center">
          <img src={assets.logo} alt="logo" className="max-w-40" />

          <div className="relative py-2 group">
            <img
              src={assets.menu_icon}
              alt="menu"
              className="max-h-5 cursor-pointer"
            />
            <div className="absolute top-full right-0 z-20 w-32 p-5 rounded-md bg-[#282142] border border-gray-600 hidden group-hover:block">
              <p
                onClick={() => navigate("/profile")}
                className="cursor-pointer"
              >
                Edit Profile
              </p>
              <hr className="my-2 border-gray-600 border-t" />
              <p className="cursor-pointer" onClick={logout}>
                Logout
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex flex-row justify-between items-center mt-3">
          <div className="flex items-center justify-center mr-2">
            <img src={assets.search_icon} alt="Search" className="w-3 h-3" />
          </div>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            type="text"
            placeholder="Search User..."
            className="bg-transparent flex-1 outline-none border-b border-gray-500 text-white focus:outline-none"
          />
        </div>
      </div>

      {/* User List */}
      <div className="flex flex-col gap-2">
        {filteredUsers.length === 0 ? (
          <p className="text-gray-400 text-sm px-2">No users found</p>
        ) : (
          filteredUsers.map((u, index) => (
            <div
              onClick={() => {
                setSelectedUser(u);
                setUnseenMessages((prev) => ({ ...prev, [u._id]: 0 }));
              }}
              key={u._id || index}
              className={`relative flex items-center gap-2 rounded p-2 pl-4 cursor-pointer max-sm:text-sm hover:bg-[#282142]/30 ${
                selectedUser?._id === u._id ? "bg-[#282142]/50" : ""
              }`}
            >
              <img
                src={u?.profilePic || assets.avatar_icon}
                alt="avatar"
                className="w-[35px] aspect-auto rounded-full"
              />
              <div className="flex flex-col leading-5">
                <p>{u?.fullName || "Unknown User"}</p>
                {onlineUsers.includes(u._id) ? (
                  <span className="text-green-400 text-xs">Online</span>
                ) : (
                  <span className="text-neutral-400 text-xs">Offline</span>
                )}
              </div>
              {unseenMessages?.[u._id] > 0 && (
                <p className="absolute top-4 right-4 text-xs h-5 w-5 flex justify-center items-center rounded-full bg-violet-500/50">
                  {unseenMessages[u._id]}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Sidebar;
