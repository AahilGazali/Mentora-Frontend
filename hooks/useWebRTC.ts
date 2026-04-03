"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ICE_SERVERS } from "../lib/constants";
import { socket } from "../lib/socket";

type MediaConstraints = {
  audio: boolean;
  video: boolean | MediaTrackConstraints;
};

async function acquireMedia(constraints: MediaConstraints): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia(constraints);
}

/** Try full A/V, then video-only, then audio-only so toggles still work when one device fails. */
async function acquireMediaWithFallback(): Promise<MediaStream> {
  try {
    return await acquireMedia({
      audio: true,
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    });
  } catch {
    try {
      return await acquireMedia({ audio: false, video: { facingMode: "user" } });
    } catch {
      return await acquireMedia({ audio: true, video: false });
    }
  }
}

export function useWebRTC(sessionId: string) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerConnection, setPeerConnection] = useState<RTCPeerConnection | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const iceQueueRef = useRef<RTCIceCandidateInit[]>([]);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const sessionIdRef = useRef(sessionId);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  const cleanupTracks = useCallback((stream: MediaStream | null) => {
    if (!stream) return;
    for (const track of stream.getTracks()) {
      track.stop();
    }
  }, []);

  const flushIceQueue = useCallback(async (pc: RTCPeerConnection) => {
    const pending = [...iceQueueRef.current];
    iceQueueRef.current = [];
    for (const c of pending) {
      try {
        await pc.addIceCandidate(c);
      } catch {
        /* ignore stale candidates */
      }
    }
  }, []);

  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

  useEffect(() => {
    remoteStreamRef.current = remoteStream;
  }, [remoteStream]);

  useEffect(() => {
    return () => {
      cleanupTracks(localStreamRef.current);
      cleanupTracks(remoteStreamRef.current);
      pcRef.current?.close();
      pcRef.current = null;
      iceQueueRef.current = [];
    };
  }, [cleanupTracks]);

  const toggleMute = useCallback(() => {
    if (!localStream) return;
    const audioTracks = localStream.getAudioTracks();
    if (audioTracks.length === 0) return;

    const next = !isMuted;
    for (const track of audioTracks) {
      track.enabled = !next;
    }
    const pc = pcRef.current;
    if (pc) {
      for (const sender of pc.getSenders()) {
        if (sender.track?.kind === "audio") {
          sender.track.enabled = !next;
        }
      }
    }
    setIsMuted(next);
  }, [isMuted, localStream]);

  const toggleCamera = useCallback(() => {
    if (!localStream) return;
    const videoTracks = localStream.getVideoTracks();
    if (videoTracks.length === 0) return;

    const next = !isCameraOff;
    for (const track of videoTracks) {
      track.enabled = !next;
    }
    const pc = pcRef.current;
    if (pc) {
      for (const sender of pc.getSenders()) {
        if (sender.track?.kind === "video") {
          sender.track.enabled = !next;
        }
      }
    }
    setIsCameraOff(next);
  }, [isCameraOff, localStream]);

  const ensurePeerConnection = useCallback(async () => {
    if (pcRef.current) return pcRef.current;

    setMediaError(null);
    let stream: MediaStream;
    try {
      stream = await acquireMediaWithFallback();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not access camera or microphone";
      setMediaError(msg);
      throw e;
    }

    setLocalStream(stream);

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;
    setPeerConnection(pc);

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;
      socket.emit("webrtc:ice", {
        sessionId: sessionIdRef.current,
        candidate: event.candidate
      });
    };

    pc.ontrack = (event) => {
      const track = event.track;
      if (!track) return;
      setRemoteStream((prev) => {
        const existing = prev ? prev.getTracks() : [];
        if (existing.some((t) => t.id === track.id)) {
          return prev ?? new MediaStream();
        }
        return new MediaStream([...existing, track]);
      });
    };

    for (const t of stream.getTracks()) {
      pc.addTrack(t, stream);
    }

    return pc;
  }, []);

  const startCall = useCallback(
    async (isMentor: boolean): Promise<RTCSessionDescriptionInit | null> => {
      const pc = await ensurePeerConnection();
      if (!isMentor) return null;

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      return offer;
    },
    [ensurePeerConnection]
  );

  const resendOffer = useCallback(async (): Promise<RTCSessionDescriptionInit | null> => {
    const pc = pcRef.current;
    if (!pc || !localStreamRef.current) {
      return startCall(true);
    }
    try {
      const offer = await pc.createOffer({ iceRestart: true });
      await pc.setLocalDescription(offer);
      return offer;
    } catch {
      return startCall(true);
    }
  }, [startCall]);

  const handleOffer = useCallback(
    async (offer: RTCSessionDescriptionInit) => {
      const pc = await ensurePeerConnection();
      await pc.setRemoteDescription(offer);
      await flushIceQueue(pc);

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      return answer;
    },
    [ensurePeerConnection, flushIceQueue]
  );

  const handleAnswer = useCallback(
    async (answer: RTCSessionDescriptionInit) => {
      const pc = await ensurePeerConnection();
      await pc.setRemoteDescription(answer);
      await flushIceQueue(pc);
    },
    [ensurePeerConnection, flushIceQueue]
  );

  const handleIceCandidate = useCallback(
    async (candidate: RTCIceCandidateInit) => {
      const pc = await ensurePeerConnection();
      if (!pc.remoteDescription) {
        iceQueueRef.current.push(candidate);
        return;
      }
      try {
        await pc.addIceCandidate(candidate);
      } catch {
        iceQueueRef.current.push(candidate);
      }
    },
    [ensurePeerConnection]
  );

  const retryMedia = useCallback(async () => {
    cleanupTracks(localStreamRef.current);
    cleanupTracks(remoteStreamRef.current);
    setLocalStream(null);
    setRemoteStream(null);
    pcRef.current?.close();
    pcRef.current = null;
    setPeerConnection(null);
    iceQueueRef.current = [];
    setMediaError(null);
    setIsMuted(false);
    setIsCameraOff(false);
    await ensurePeerConnection();
  }, [cleanupTracks, ensurePeerConnection]);

  return {
    localStream,
    remoteStream,
    peerConnection,
    isMuted,
    isCameraOff,
    mediaError,
    toggleMute,
    toggleCamera,
    startCall,
    resendOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    retryMedia
  };
}
