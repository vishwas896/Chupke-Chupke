"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { Mic, MicOff, Video as VideoIcon, VideoOff, MessageSquare, ShieldAlert, SkipForward, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatPage() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  
  const [isSearching, setIsSearching] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState<{sender: string, text: string}[]>([]);
  const [chatInput, setChatInput] = useState("");

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const roomIdRef = useRef<string | null>(null);

  // Initialize Socket & Media
  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000");
    setSocket(newSocket);

    // Get User Media
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        setLocalStream(stream);
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        
        // Emulate user joining and searching
        // Real implementation would have user info from auth state
        newSocket.emit("userJoined", { userId: `user-${Math.random()}` });
        newSocket.emit("userSearching", { userId: `user-${Math.random()}`, preference: 'everyone', userGender: 'MALE' });
      })
      .catch((err) => console.error("Error accessing media devices.", err));

    return () => {
      newSocket.disconnect();
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // WebRTC Signaling
  useEffect(() => {
    if (!socket || !localStream) return;

    socket.on("matched", async (data: { roomId: string, peerId: string, isInitiator: boolean }) => {
      setIsSearching(false);
      setIsConnected(true);
      roomIdRef.current = data.roomId;
      
      const configuration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
      const pc = new RTCPeerConnection(configuration);
      peerConnectionRef.current = pc;

      // Add local stream tracks to PC
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });

      // Handle remote stream
      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      // Handle ICE Candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('ice-candidate', { roomId: data.roomId, candidate: event.candidate });
        }
      };

      if (data.isInitiator) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('offer', { roomId: data.roomId, offer });
      }
    });

    socket.on('offer', async (data: { sender: string, offer: any }) => {
      if (!peerConnectionRef.current) return;
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.offer));
      const answer = await peerConnectionRef.current.createAnswer();
      await peerConnectionRef.current.setLocalDescription(answer);
      socket.emit('answer', { roomId: roomIdRef.current, answer });
    });

    socket.on('answer', async (data: { sender: string, answer: any }) => {
      if (!peerConnectionRef.current) return;
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.answer));
    });

    socket.on('ice-candidate', async (data: { sender: string, candidate: any }) => {
      if (!peerConnectionRef.current) return;
      await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
    });

    socket.on('peer-skipped', () => {
      handleSkip();
    });

    return () => {
      socket.off("matched");
      socket.off("offer");
      socket.off("answer");
      socket.off("ice-candidate");
      socket.off("peer-skipped");
    };
  }, [socket, localStream]);

  const toggleMic = () => {
    if (localStream) {
      localStream.getAudioTracks()[0].enabled = !micEnabled;
      setMicEnabled(!micEnabled);
    }
  };

  const toggleCam = () => {
    if (localStream) {
      localStream.getVideoTracks()[0].enabled = !camEnabled;
      setCamEnabled(!camEnabled);
    }
  };

  const handleSkip = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    setRemoteStream(null);
    setIsConnected(false);
    setIsSearching(true);
    setMessages([]);
    socket?.emit("skip");
    socket?.emit("userSearching", { userId: `user-${Math.random()}`, preference: 'everyone', userGender: 'MALE' });
  };

  const handleEnd = () => {
    window.location.href = "/";
  };

  const sendMessage = () => {
    if (chatInput.trim()) {
      setMessages(prev => [...prev, { sender: 'me', text: chatInput }]);
      // Emit via socket...
      setChatInput("");
    }
  };

  return (
    <div className="h-screen w-full bg-black flex overflow-hidden">
      {/* Main Video Area */}
      <div className={`relative flex-1 flex flex-col transition-all duration-300 ${showChat ? 'mr-[320px]' : ''}`}>
        
        {/* Remote Video (Full Screen) */}
        <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
          {isSearching ? (
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 border-4 border-t-blue-500 border-r-purple-500 border-b-pink-500 border-l-transparent rounded-full animate-spin mb-6"></div>
              <p className="text-xl text-white font-semibold">Looking for someone...</p>
              <p className="text-sm text-white/50 mt-2">Connecting to the best match</p>
            </div>
          ) : (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Local Video (PiP) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute bottom-28 right-6 w-48 h-72 bg-zinc-800 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/10 z-20"
        >
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover mirror"
          />
        </motion.div>

        {/* Controls Overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-center pb-6 z-30">
          <div className="flex items-center gap-4 bg-black/40 backdrop-blur-md px-6 py-3 rounded-3xl border border-white/10">
            <Button variant="ghost" size="icon" onClick={toggleMic} className={`rounded-full w-12 h-12 ${!micEnabled ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30 hover:text-red-500' : 'text-white hover:bg-white/20'}`}>
              {micEnabled ? <Mic /> : <MicOff />}
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleCam} className={`rounded-full w-12 h-12 ${!camEnabled ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30 hover:text-red-500' : 'text-white hover:bg-white/20'}`}>
              {camEnabled ? <VideoIcon /> : <VideoOff />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowChat(!showChat)} className={`rounded-full w-12 h-12 ${showChat ? 'bg-blue-500/20 text-blue-500' : 'text-white hover:bg-white/20'}`}>
              <MessageSquare />
            </Button>
            
            <div className="w-px h-8 bg-white/20 mx-2" />
            
            <Button variant="ghost" size="icon" className="rounded-full w-12 h-12 text-yellow-500 hover:bg-yellow-500/20">
              <ShieldAlert />
            </Button>
            <Button onClick={handleSkip} className="rounded-full h-12 px-6 bg-white text-black hover:bg-zinc-200 font-bold ml-2">
              <SkipForward className="mr-2" /> Skip
            </Button>
            <Button variant="destructive" size="icon" onClick={handleEnd} className="rounded-full w-12 h-12 ml-2">
              <X />
            </Button>
          </div>
        </div>
      </div>

      {/* Side Chat Drawer */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ x: 320 }}
            animate={{ x: 0 }}
            exit={{ x: 320 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="absolute top-0 right-0 bottom-0 w-[320px] bg-zinc-950 border-l border-white/10 flex flex-col z-40"
          >
            <div className="p-4 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-white font-semibold">Live Chat</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowChat(false)} className="text-white/50 hover:text-white rounded-full h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${msg.sender === 'me' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-white'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-white/10 bg-zinc-950">
              <div className="flex items-center gap-2">
                <Input 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..." 
                  className="bg-white/5 border-white/10 text-white rounded-xl"
                />
                <Button size="icon" onClick={sendMessage} className="bg-blue-600 hover:bg-blue-700 rounded-xl">
                  <Send className="w-4 h-4 text-white" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
}
