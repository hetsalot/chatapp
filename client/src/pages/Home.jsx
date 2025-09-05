import React, { useContext } from "react";
import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import RightSidebar from "../components/RightSidebar";
import { ChatContext } from "../../context/ChatContext";

const Home = () => {
  // ✅ FIXED: Use ChatContext instead of local state
  const { selectedUser } = useContext(ChatContext);

  return (
    <div className="border w-full h-screen sm:px-[15%] sm:py-[5%]">
      <div
        className={`backdrop-blur-xl border-2 border-gray-700 rounded-2xl h-full w-full overflow-hidden grid relative ${
          selectedUser
            ? "grid-cols-1 sm:grid-cols-[300px_1fr_280px]" // Sidebar | Chat | RightSidebar
            : "grid-cols-1 sm:grid-cols-[400px_1fr]" // Wider Sidebar | Chat
        }`}
      >
        <Sidebar />
        <ChatContainer />
        {selectedUser && <RightSidebar />}
      </div>
    </div>
  );
};

export default Home;
