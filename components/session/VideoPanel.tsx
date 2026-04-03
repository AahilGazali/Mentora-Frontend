"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { socket } from "../../lib/socket";
import { useWebRTC } from "../../hooks/useWebRTC";
import { Button } from "../ui/Button";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";

type Props = {
  sessionId: string;
  isMentor: boolean;
};

function hasLiveVideo(stream: MediaStream | null): boolean {
  if (!stream) return false;
  return stream.getVideoTracks().some((t) => t.readyState === "live" && t.enabled);
}

export function VideoPanel({ sessionId, isMentor }: Props) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const {
    localStream,
    remoteStream,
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
  } = useWebRTC(sessionId);

  const [isReady, setIsReady] = useState(false);

  const remoteLabel = isMentor ? "Student" : "Mentor";
  const hasRemoteVideo = useMemo(() => hasLiveVideo(remoteStream), [remoteStream]);

  const hasAudio = Boolean(localStream?.getAudioTracks().length);
  const hasVideo = Boolean(localStream?.getVideoTracks().length);

  useEffect(() => {
    const el = localVideoRef.current;
    if (!el || !localStream) return;
    el.srcObject = localStream;
    void el.play().catch(() => {
      /* autoplay policy */
    });
  }, [localStream]);

  useEffect(() => {
    const el = remoteVideoRef.current;
    if (!el || !remoteStream) return;
    el.srcObject = remoteStream;
    void el.play().catch(() => {
      /* autoplay policy */
    });
  }, [remoteStream]);

  /** Mentor & student: prime getUserMedia + PC immediately so local preview + toggles work. */
  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const offer = await startCall(isMentor);
        if (!active) return;
        if (isMentor && offer) {
          socket.emit("webrtc:offer", { sessionId, offer });
        }
      } catch {
        /* mediaError set inside hook */
      } finally {
        if (active) setIsReady(true);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [isMentor, sessionId, startCall]);

  const retryConnection = useCallback(async () => {
    try {
      await retryMedia();
      if (isMentor) {
        const offer = await resendOffer();
        if (offer) socket.emit("webrtc:offer", { sessionId, offer });
      } else {
        socket.emit("webrtc:request_offer", { sessionId });
      }
    } catch {
      /* hook sets mediaError */
    }
  }, [isMentor, resendOffer, retryMedia, sessionId]);

  useEffect(() => {
    if (isMentor) return;
    const t = window.setTimeout(() => {
      socket.emit("webrtc:request_offer", { sessionId });
    }, 600);
    return () => window.clearTimeout(t);
  }, [isMentor, sessionId]);

  useEffect(() => {
    if (!isMentor) return;

    let debounce: number | null = null;
    const onRequest = (payload: { sessionId?: string }) => {
      if (payload?.sessionId !== sessionId) return;
      if (debounce) window.clearTimeout(debounce);
      debounce = window.setTimeout(() => {
        void (async () => {
          const offer = await resendOffer();
          if (offer) socket.emit("webrtc:offer", { sessionId, offer });
        })();
      }, 200);
    };

    socket.on("webrtc:request_offer", onRequest);
    return () => {
      socket.off("webrtc:request_offer", onRequest);
      if (debounce) window.clearTimeout(debounce);
    };
  }, [isMentor, resendOffer, sessionId]);

  // If Socket.io reconnects mid-session, renegotiate so media becomes live again.
  useEffect(() => {
    const onSocketConnect = () => {
      // Keep it lightweight: just re-trigger offer/request. The hook handles retryMedia/media errors.
      if (isMentor) {
        void (async () => {
          try {
            const offer = await resendOffer();
            if (offer) socket.emit("webrtc:offer", { sessionId, offer });
          } catch {
            // ignore; UI will show mediaError when appropriate
          }
        })();
      } else {
        void (async () => {
          try {
            socket.emit("webrtc:request_offer", { sessionId });
          } catch {
            // ignore
          }
        })();
      }
    };

    socket.on("connect", onSocketConnect);
    return () => {
      socket.off("connect", onSocketConnect);
    };
  }, [isMentor, resendOffer, sessionId]);

  useEffect(() => {
    const onPeerJoined = (payload: { sessionId?: string }) => {
      if (payload?.sessionId !== sessionId) return;
      if (!isMentor) return;
      window.setTimeout(() => {
        void (async () => {
          const offer = await resendOffer();
          if (offer) socket.emit("webrtc:offer", { sessionId, offer });
        })();
      }, 120);
    };

    socket.on("session:peer_joined", onPeerJoined);
    return () => {
      socket.off("session:peer_joined", onPeerJoined);
    };
  }, [isMentor, resendOffer, sessionId]);

  useEffect(() => {
    const onOffer = async (payload: { sessionId?: string; offer?: RTCSessionDescriptionInit }) => {
      if (isMentor) return;
      if (payload.sessionId && payload.sessionId !== sessionId) return;
      if (!payload.offer) return;
      try {
        const answer = await handleOffer(payload.offer);
        socket.emit("webrtc:answer", { sessionId, answer });
      } catch {
        /* negotiation failed */
      }
    };

    const onAnswer = async (payload: { sessionId?: string; answer?: RTCSessionDescriptionInit }) => {
      if (!isMentor) return;
      if (payload.sessionId && payload.sessionId !== sessionId) return;
      if (!payload.answer) return;
      try {
        await handleAnswer(payload.answer);
      } catch {
        /* negotiation failed */
      }
    };

    const onIce = async (payload: { sessionId?: string; candidate?: RTCIceCandidateInit }) => {
      if (payload.sessionId && payload.sessionId !== sessionId) return;
      if (!payload.candidate) return;
      try {
        await handleIceCandidate(payload.candidate);
      } catch {
        /* ignore */
      }
    };

    socket.on("webrtc:offer", onOffer);
    socket.on("webrtc:answer", onAnswer);
    socket.on("webrtc:ice", onIce);

    return () => {
      socket.off("webrtc:offer", onOffer);
      socket.off("webrtc:answer", onAnswer);
      socket.off("webrtc:ice", onIce);
    };
  }, [handleAnswer, handleIceCandidate, handleOffer, isMentor, sessionId]);

  return (
    <div className="relative flex h-full min-h-0 flex-col p-3">
      {mediaError ? (
        <div className="mb-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
          <p className="font-medium">Camera / microphone blocked or unavailable</p>
          <p className="mt-1 text-amber-200/80">{mediaError}</p>
          <Button type="button" variant="outline" size="md" className="mt-2 h-9 text-xs" onClick={() => void retryConnection()}>
            Try again
          </Button>
        </div>
      ) : null}

      <div className="grid min-h-[140px] w-full grid-cols-2 gap-2">
        <div className="relative h-[120px] overflow-hidden rounded-xl bg-[rgba(15,23,42,0.75)] ring-1 ring-[var(--border)]">
          <video ref={localVideoRef} className="h-full w-full object-cover" autoPlay playsInline muted />
          <div className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-slate-100">
            You
          </div>
          {!localStream ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 px-2 text-center text-[10px] font-medium text-slate-300">
              Starting camera...
            </div>
          ) : null}
          {localStream && isCameraOff ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-[10px] font-semibold text-slate-200">
              Camera off
            </div>
          ) : null}
        </div>

        <div className="relative h-[120px] overflow-hidden rounded-xl bg-[rgba(15,23,42,0.75)] ring-1 ring-[var(--border)]">
          <video
            ref={remoteVideoRef}
            className="h-full w-full object-cover"
            autoPlay
            playsInline
            muted={false}
          />
          <div className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-slate-100">
            {remoteLabel}
          </div>
          {!hasRemoteVideo ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 px-2 text-center text-[10px] font-medium text-slate-300">
              Waiting for {remoteLabel.toLowerCase()}...
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex shrink-0 items-center justify-center gap-3 pb-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => toggleMute()}
          className="h-11 min-w-[118px] rounded-xl border border-white/20 bg-white/5 px-4 text-sm"
          disabled={!isReady || !localStream || !hasAudio}
          title={!hasAudio ? "No microphone in this session" : isMuted ? "Turn microphone on" : "Turn microphone off"}
        >
          {isMuted ? <MicOff className="h-5 w-5 text-[var(--danger)]" /> : <Mic className="h-5 w-5" />}
          {isMuted ? "Mic off" : "Mic on"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => toggleCamera()}
          className="h-11 min-w-[118px] rounded-xl border border-white/20 bg-white/5 px-4 text-sm"
          disabled={!isReady || !localStream || !hasVideo}
          title={!hasVideo ? "No camera in this session" : isCameraOff ? "Turn camera on" : "Turn camera off"}
        >
          {isCameraOff ? <VideoOff className="h-5 w-5 text-[var(--danger)]" /> : <Video className="h-5 w-5" />}
          {isCameraOff ? "Cam off" : "Cam on"}
        </Button>
      </div>
    </div>
  );
}
