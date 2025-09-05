import React, { useContext, useEffect, useRef, useState } from "react";
import assets from "../assets/assets";
import { formatMessageTime } from "../lib/utils";
import { ChatContext } from "../../context/ChatContext";
import { AuthContext } from "../../context/AuthContext";
import toast from "react-hot-toast";

const ChatContainer = () => {
  const { selectedUser, setSelectedUser, messages, getMessages, sendMessage } =
    useContext(ChatContext);
  const { authUser, onlineUsers = [] } = useContext(AuthContext); // ✅ FIXED: Changed 'user' to 'authUser'

  const scrollEnd = useRef();
  const [input, setInput] = useState("");

  // Send text message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (input.trim() === "") return;
    await sendMessage({ text: input.trim() });
    setInput("");
  };

  // Send image message
  const handleSendImage = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Select an image file");
      return;
    }
    const reader = new FileReader();

    reader.onloadend = async () => {
      await sendMessage({ image: reader.result });
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  // Load messages when user changes
  useEffect(() => {
    if (selectedUser?._id) {
      getMessages(selectedUser._id);
    }
  }, [selectedUser]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollEnd.current && messages) {
      scrollEnd.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return selectedUser ? (
    <div className="h-full overflow-scroll relative backdrop-blur-lg ">
      {/* Header */}
      <div className="flex items-center gap-3 py-3 mx-4 border-b border-stone-500 ">
        <img
          src={selectedUser?.profilePic || assets.avatar_icon}
          alt="profile"
          className="w-8 rounded-full"
        />
        <p className="flex-1 text-lg text-white flex items-center gap-2">
          {selectedUser?.fullName}
          <span
            className={`w-2 h-2 rounded-full ${
              onlineUsers?.includes(selectedUser?._id)
                ? "bg-green-500"
                : "bg-gray-400"
            }`}
          />
        </p>
        <img
          onClick={() => setSelectedUser(null)}
          src={assets.arrow_icon}
          alt=""
          className="md:hidden max-w-7 cursor-pointer"
        />
        <img src={assets.help_icon} alt="" className="max-md:hidden max-w-5" />
      </div>

      {/* Chat Messages */}
      <div className="flex flex-col overflow-y-scroll h-[calc(100%-120px)] p-3 pb-6">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message, index) => {
            // ✅ FIXED: Use authUser instead of user
            const currentUserId = authUser?._id;
            const isMine =
              currentUserId &&
              String(message.senderId) === String(currentUserId);

            return (
              <div
                key={message._id || index}
                className={`flex items-end gap-2 ${
                  isMine ? "flex-row-reverse" : ""
                }`}
              >
                <div className="text-center text-xs">
                  <img
                    src={
                      isMine
                        ? authUser?.profilePic || assets.avatar_icon // ✅ FIXED: Now using authUser consistently
                        : selectedUser?.profilePic || assets.avatar_icon
                    }
                    className="w-6 rounded-full"
                    alt="avatar"
                  />
                  <p className="text-gray-500">
                    {formatMessageTime(message.createdAt)}
                  </p>
                </div>

                {message.image ? (
                  <img
                    src={message.image}
                    alt="message content"
                    className="max-w-[320px] border border-gray-700 rounded-lg overflow-hidden mb-8"
                  />
                ) : (
                  <p
                    className={`p-2 max-w-[200px] md:text-sm font-light rounded-lg mb-8 break-all bg-violet-500/30 text-white ${
                      isMine ? "rounded-br-none" : "rounded-bl-none"
                    }`}
                  >
                    {message.text}
                  </p>
                )}
              </div>
            );
          })
        )}
        <div ref={scrollEnd}></div>
      </div>

      {/* Bottom Input Area */}
      <div className="flex items-center justify-center gap-3 p-3">
        <div className="flex flex-1 h-[50%] items-center px-3 rounded-full bg-gray-100/12 ">
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 text-sm border-none rounded-lg outline-none text-white placeholder-gray-400 p-2"
            onChange={(e) => setInput(e.target.value)}
            value={input}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage(e)}
          />
          <input
            type="file"
            id="image"
            accept="image/png, image/jpeg, image/jpg"
            onChange={handleSendImage}
            hidden
          />
          <label htmlFor="image">
            <img
              src={assets.gallery_icon}
              alt="upload"
              className="w-5 mr-2 cursor-pointer"
            />
          </label>
        </div>
        <img
          src={assets.send_button}
          onClick={handleSendMessage}
          alt="send"
          className="w-7 cursor-pointer"
        />
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center gap-2 text-gray-500 bg-white/10 max-md:hidden">
      <img src={assets.logo_icon} className="max-w-16" />
      <p className="text-lg font-medium text-white">Chat anytime, anywhere</p>
    </div>
  );
};

export default ChatContainer;
