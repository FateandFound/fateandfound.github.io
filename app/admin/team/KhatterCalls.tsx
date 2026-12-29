"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@/lib/supabase";

type TeamPerson = { auth_user_id: string | null; email: string; display_name: string; is_active: boolean };
type CallType = "voice" | "video";
type CallStatus = "ringing" | "accepted" | "declined" | "missed" | "ended";
type CallRow = { id: string; caller_id: string; callee_id: string; call_type: CallType; status: CallStatus; created_at: string; answered_at: string | null; ended_at: string | null };
type SignalRow = { id: string; call_id: string; from_user_id: string; to_user_id: string; signal_type: "offer" | "answer" | "ice-candidate"; payload: RTCSessionDescriptionInit | RTCIceCandidateInit };
type CallRequest = { targetId: string; kind: CallType; nonce: number };
type IconName = "phone" | "video" | "mic" | "micOff" | "camera" | "cameraOff" | "share" | "end" | "volume" | "volumeOff" | "check" | "close" | "clock" | "arrow" | "monitor";

const FALLBACK_ICE_SERVERS: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];

function CallIcon({ name, size = 17 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    phone: <><path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 3a14 14 0 0 1-6-6l3-2-2-5Z"/></>,
    video: <><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></>,
    mic: <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"/></>,
    micOff: <><path d="m3 3 18 18"/><path d="M9 9v3a3 3 0 0 0 5.1 2.1M15 9V6a3 3 0 0 0-5.9-.7M5 11a7 7 0 0 0 12 5M12 18v3m-4 0h8"/></>,
    camera: <><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></>,
    cameraOff: <><path d="m3 3 18 18"/><path d="M16 10 21 7v10l-5-3M5 6h9a2 2 0 0 1 2 2v8M3 8v8a2 2 0 0 0 2 2h9"/></>,
    share: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-4-9 4-4 4 4m-4-4v8"/></>,
    end: <><path d="M4 15c4-4 12-4 16 0l-3 4-4-2h-2l-4 2-3-4Z"/></>,
    volume: <><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M17 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></>,
    volumeOff: <><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="m17 9 5 6m0-6-5 6"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    monitor: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

async function getIceServers(): Promise<{ servers: RTCIceServer[]; relayAvailable: boolean }> {
  if (!supabase) return { servers: FALLBACK_ICE_SERVERS, relayAvailable: false };
  try {
    const result = await supabase.functions.invoke("khatter-ice-config");
    const servers = result.data?.iceServers;
    if (!result.error && Array.isArray(servers) && servers.length > 0) {
      return { servers: servers as RTCIceServer[], relayAvailable: true };
    }
  } catch {
    // The direct STUN fallback still permits same-network calls.
  }
  return { servers: FALLBACK_ICE_SERVERS, relayAvailable: false };
}

function formatDuration(startedAt: string | null, endedAt: string | null = null) {
  if (!startedAt) return "00:00";
  const finish = endedAt ? new Date(endedAt).getTime() : Date.now();
  const seconds = Math.max(0, Math.floor((finish - new Date(startedAt).getTime()) / 1000));
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}

function readableMediaError(error: unknown, kind: CallType) {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") return "Allow microphone" + (kind === "video" ? " and camera" : "") + " access in your browser, then try again.";
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") return "No compatible " + (kind === "video" ? "camera or microphone" : "microphone") + " was found on this device.";
    if (error.name === "NotReadableError") return "Your microphone or camera may already be in use by another app.";
    if (error.name === "OverconstrainedError") return "This device cannot meet the requested media settings. Try again with standard settings.";
  }
  return error instanceof Error ? error.message : "Unable to start the call. Check your microphone and camera permissions.";
}

export default function KhatterCalls({ members, uid, request, compact = false }: { members: TeamPerson[]; uid: string; request: CallRequest | null; compact?: boolean }) {
  const [active, setActive] = useState<CallRow | null>(null);
  const [incoming, setIncoming] = useState<CallRow | null>(null);
  const [personId, setPersonId] = useState("");
  const [kind, setKind] = useState<CallType>("voice");
  const [statusText, setStatusText] = useState("");
  const [history, setHistory] = useState<CallRow[]>([]);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [audioPlaybackBlocked, setAudioPlaybackBlocked] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [relayAvailable, setRelayAvailable] = useState<boolean | null>(null);
  const [elapsed, setElapsed] = useState("00:00");
  const [historySearch, setHistorySearch] = useState("");
  const [historyType, setHistoryType] = useState<"all" | CallType>("all");
  const [historyDirection, setHistoryDirection] = useState<"all" | "incoming" | "outgoing">("all");

  const pc = useRef<RTCPeerConnection | null>(null);
  const local = useRef<MediaStream | null>(null);
  const screen = useRef<MediaStream | null>(null);
  const activeRef = useRef<CallRow | null>(null);
  const processed = useRef<Set<string>>(new Set());
  const pendingIce = useRef<RTCIceCandidateInit[]>([]);
  const restartAttempts = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  const personName = useCallback((id: string) => {
    const member = members.find(person => person.auth_user_id === id);
    return member?.display_name || member?.email || "Team member";
  }, [members]);

  const refreshHistory = useCallback(async () => {
    if (!supabase || !uid) return;
    const result = await supabase.from("team_calls")
      .select("id,caller_id,callee_id,call_type,status,created_at,answered_at,ended_at")
      .or("caller_id.eq." + uid + ",callee_id.eq." + uid)
      .order("created_at", { ascending: false }).limit(250);
    if (result.error) { setStatusText("Call history could not be refreshed: " + result.error.message); return; }
    setHistory((result.data || []) as CallRow[]);
  }, [uid]);

  const stopMedia = useCallback(() => {
    if (pc.current) {
      pc.current.onicecandidate = null;
      pc.current.ontrack = null;
      pc.current.onconnectionstatechange = null;
      pc.current.close();
      pc.current = null;
    }
    local.current?.getTracks().forEach(track => track.stop());
    screen.current?.getTracks().forEach(track => track.stop());
    local.current = null;
    screen.current = null;
    processed.current.clear();
    pendingIce.current = [];
    restartAttempts.current = 0;
    setLocalStream(null);
    setRemoteStream(null);
    setMicMuted(false);
    setCameraOff(false);
    setSpeakerMuted(false);
    setAudioPlaybackBlocked(false);
    setScreenSharing(false);
    setRelayAvailable(null);
  }, []);

  const clearActive = useCallback(() => {
    stopMedia();
    activeRef.current = null;
    setActive(null);
    setIncoming(null);
    setStatusText("");
    setElapsed("00:00");
  }, [stopMedia]);

  const sendSignal = useCallback(async (call: CallRow, to: string, type: SignalRow["signal_type"], payload: RTCSessionDescriptionInit | RTCIceCandidateInit) => {
    if (!supabase) throw new Error("The messaging connection is unavailable.");
    const result = await supabase.from("team_call_signals").insert({
      call_id: call.id, from_user_id: uid, to_user_id: to, signal_type: type, payload,
    });
    if (result.error) {
      setStatusText("Call signalling failed: " + result.error.message);
      throw result.error;
    }
  }, [uid]);

  const makePeer = useCallback((call: CallRow, peerId: string, stream: MediaStream, iceServers: RTCIceServer[]) => {
    const connection = new RTCPeerConnection({ iceServers, iceTransportPolicy: "all" });
    pc.current = connection;
    stream.getTracks().forEach(track => connection.addTrack(track, stream));
    connection.ontrack = event => {
      const incomingStream = event.streams[0] || new MediaStream([event.track]);
      setRemoteStream(incomingStream);
    };
    connection.onicecandidate = event => {
      if (event.candidate) {
        void sendSignal(call, peerId, "ice-candidate", event.candidate.toJSON()).catch(error => {
          setStatusText(error instanceof Error ? error.message : "A network candidate could not be sent.");
        });
      }
    };
    connection.onconnectionstatechange = () => {
      if (connection.connectionState === "connected") {
        restartAttempts.current = 0;
        setStatusText("Connected");
      } else if (connection.connectionState === "disconnected") {
        setStatusText("Connection interrupted · trying to reconnect…");
      } else if (connection.connectionState === "failed") {
        if (call.caller_id === uid && restartAttempts.current < 1) {
          restartAttempts.current += 1;
          setStatusText("Refreshing the secure connection…");
          void (async () => {
            try {
              connection.restartIce();
              const offer = await connection.createOffer({ iceRestart: true });
              await connection.setLocalDescription(offer);
              await sendSignal(call, peerId, "offer", offer);
            } catch {
              setStatusText("The network connection could not be restored. Try ending and restarting the call.");
            }
          })();
        } else {
          setStatusText("Connection failed · check your network or move to a stronger signal.");
        }
      }
    };
    return connection;
  }, [sendSignal, uid]);

  const applySignal = useCallback(async (call: CallRow, signal: SignalRow) => {
    if (signal.from_user_id === uid || signal.to_user_id !== uid || processed.current.has(signal.id)) return;
    const connection = pc.current;
    if (!connection) return;
    processed.current.add(signal.id);
    try {
      if (signal.signal_type === "offer" && call.callee_id === uid) {
        await connection.setRemoteDescription(new RTCSessionDescription(signal.payload as RTCSessionDescriptionInit));
        for (const candidate of pendingIce.current.splice(0)) await connection.addIceCandidate(new RTCIceCandidate(candidate));
        const answer = await connection.createAnswer();
        await connection.setLocalDescription(answer);
        await sendSignal(call, call.caller_id, "answer", answer);
        const result = await supabase?.from("team_calls").update({ status: "accepted", answered_at: new Date().toISOString() }).eq("id", call.id);
        if (result?.error) throw result.error;
        const accepted = { ...call, status: "accepted" as CallStatus, answered_at: new Date().toISOString() };
        activeRef.current = accepted;
        setActive(accepted);
      } else if (signal.signal_type === "answer" && call.caller_id === uid) {
        await connection.setRemoteDescription(new RTCSessionDescription(signal.payload as RTCSessionDescriptionInit));
        for (const candidate of pendingIce.current.splice(0)) await connection.addIceCandidate(new RTCIceCandidate(candidate));
      } else if (signal.signal_type === "ice-candidate") {
        const candidate = signal.payload as RTCIceCandidateInit;
        if (connection.remoteDescription) await connection.addIceCandidate(new RTCIceCandidate(candidate));
        else pendingIce.current.push(candidate);
      }
    } catch (error) {
      processed.current.delete(signal.id);
      setStatusText(error instanceof Error ? "Call setup error: " + error.message : "The call connection could not be established.");
    }
  }, [sendSignal, uid]);

  useEffect(() => {
    if (!supabase || !uid) return;
    const client = supabase;
    let live = true;
    const load = async () => {
      const result = await client.from("team_calls")
        .select("id,caller_id,callee_id,call_type,status,created_at,answered_at,ended_at")
        .or("caller_id.eq." + uid + ",callee_id.eq." + uid)
        .order("created_at", { ascending: false }).limit(60);
      if (!live || result.error) return;
      const rows = (result.data || []) as CallRow[];
      const ringing = rows.find(call => call.callee_id === uid && call.status === "ringing");
      setIncoming(previous => ringing && !activeRef.current ? ringing : previous && rows.some(row => row.id === previous.id && row.status === "ringing") ? previous : null);
      const current = activeRef.current;
      if (current) {
        const latest = rows.find(row => row.id === current.id);
        if (latest) {
          activeRef.current = latest;
          setActive(latest);
          if (["ended", "declined", "missed"].includes(latest.status)) {
            clearActive();
            setStatusText(latest.status === "missed" ? "The call was not answered." : "The other participant ended the call.");
            void refreshHistory();
          }
        }
      }
    };
    void load();
    void refreshHistory();
    const channel = client.channel("khatter-calls-" + uid)
      .on("postgres_changes", { event: "*", schema: "public", table: "team_calls" }, () => { void load(); void refreshHistory(); })
      .subscribe();
    const timer = window.setInterval(() => void load(), 5000);
    return () => { live = false; window.clearInterval(timer); void client.removeChannel(channel); };
  }, [uid, clearActive, refreshHistory]);

  useEffect(() => {
    if (!active || !supabase) return;
    const client = supabase;
    let live = true;
    const fetchSignals = async () => {
      const result = await client.from("team_call_signals")
        .select("id,call_id,from_user_id,to_user_id,signal_type,payload")
        .eq("call_id", active.id).eq("to_user_id", uid).order("created_at");
      if (!live || result.error) return;
      for (const signal of (result.data || []) as SignalRow[]) await applySignal(active, signal);
    };
    void fetchSignals();
    const channel = client.channel("khatter-call-signals-" + active.id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "team_call_signals", filter: "call_id=eq." + active.id }, () => void fetchSignals())
      .subscribe();
    const timer = window.setInterval(() => void fetchSignals(), 1800);
    return () => { live = false; window.clearInterval(timer); void client.removeChannel(channel); };
  }, [active?.id, uid, applySignal]);

  useEffect(() => {
    let live = true;
    const play = async (element: HTMLMediaElement | null, stream: MediaStream | null) => {
      if (!element || !stream) return;
      element.srcObject = stream;
      try { await element.play(); if (live && element === audioRef.current) setAudioPlaybackBlocked(false); }
      catch { if (live && element === audioRef.current) { setAudioPlaybackBlocked(true); setStatusText("Call connected · enable audio to hear the other participant."); } }
    };
    if (remoteStream) {
      void play(audioRef.current, remoteStream);
      void play(videoRef.current, remoteStream);
    }
    if (localStream) void play(localVideoRef.current, localStream);
    return () => { live = false; };
  }, [remoteStream, localStream, active?.call_type]);

  useEffect(() => {
    if (!active || active.status !== "accepted" || !active.answered_at) return;
    const update = () => setElapsed(formatDuration(active.answered_at));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [active?.id, active?.status, active?.answered_at]);

  useEffect(() => {
    if (!active || active.caller_id !== uid || active.status !== "ringing") return;
    const timeout = window.setTimeout(async () => {
      if (supabase && activeRef.current?.id === active.id && activeRef.current.status === "ringing") {
        await supabase.from("team_calls").update({ status: "missed", ended_at: new Date().toISOString() }).eq("id", active.id);
        clearActive();
        setStatusText("No answer · the call was marked as missed.");
        void refreshHistory();
      }
    }, 45000);
    return () => window.clearTimeout(timeout);
  }, [active?.id, active?.status, uid, clearActive, refreshHistory]);

  useEffect(() => () => { stopMedia(); }, [stopMedia]);

  const startCall = async (targetId = personId, callKind = kind) => {
    if (!supabase || !targetId || targetId === uid) return;
    const target = members.find(member => member.auth_user_id === targetId && member.is_active);
    if (!target) { setStatusText("Choose an active team member."); return; }
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === "undefined") {
      setStatusText("Voice and video calls need a modern browser with microphone and camera support. Open this workspace in Safari or Chrome.");
      return;
    }
    setStatusText("Preparing a secure connection…");
    try {
      const ice = await getIceServers();
      setRelayAvailable(ice.relayAvailable);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: callKind === "video" ? { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } } : false,
      });
      local.current = stream;
      setLocalStream(stream);
      const row = await supabase.from("team_calls")
        .insert({ caller_id: uid, callee_id: targetId, call_type: callKind, status: "ringing" })
        .select("id,caller_id,callee_id,call_type,status,created_at,answered_at,ended_at").single();
      if (row.error) throw row.error;
      const call = row.data as CallRow;
      activeRef.current = call;
      setActive(call);
      setIncoming(null);
      setStatusText(ice.relayAvailable ? "Calling " + personName(targetId) + "…" : "Calling with direct network routing · some restrictive networks may not connect…");
      const connection = makePeer(call, targetId, stream, ice.servers);
      const offer = await connection.createOffer();
      await connection.setLocalDescription(offer);
      await sendSignal(call, targetId, "offer", offer);
      await refreshHistory();
    } catch (error) {
      stopMedia();
      setStatusText(readableMediaError(error, callKind));
    }
  };

  useEffect(() => {
    if (!request) return;
    setPersonId(request.targetId);
    setKind(request.kind);
    void startCall(request.targetId, request.kind);
  }, [request?.nonce]);

  const acceptCall = async () => {
    if (!supabase || !incoming) return;
    const call = incoming;
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === "undefined") {
      setStatusText("This browser cannot access voice or video calling.");
      return;
    }
    setStatusText("Joining the call…");
    try {
      const ice = await getIceServers();
      setRelayAvailable(ice.relayAvailable);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: call.call_type === "video" ? { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } } : false,
      });
      local.current = stream;
      setLocalStream(stream);
      activeRef.current = call;
      setActive(call);
      setIncoming(null);
      makePeer(call, call.caller_id, stream, ice.servers);
      setStatusText(ice.relayAvailable ? "Connecting…" : "Connecting over direct routing…");
    } catch (error) {
      stopMedia();
      setStatusText(readableMediaError(error, call.call_type));
    }
  };

  const declineCall = async () => {
    if (!supabase || !incoming) return;
    const result = await supabase.from("team_calls").update({ status: "declined", ended_at: new Date().toISOString() }).eq("id", incoming.id);
    if (result.error) setStatusText("The call could not be declined: " + result.error.message);
    setIncoming(null);
    void refreshHistory();
  };

  const endCall = async () => {
    const call = activeRef.current;
    if (supabase && call) {
      const result = await supabase.from("team_calls").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", call.id);
      if (result.error) setStatusText("The call could not be ended cleanly: " + result.error.message);
    }
    clearActive();
    void refreshHistory();
  };

  const toggleMic = () => {
    const next = !micMuted;
    local.current?.getAudioTracks().forEach(track => { track.enabled = !next; });
    setMicMuted(next);
  };

  const toggleCamera = () => {
    if (screenSharing) return;
    const next = !cameraOff;
    local.current?.getVideoTracks().forEach(track => { track.enabled = !next; });
    setCameraOff(next);
  };

  const toggleSpeaker = () => {
    const next = !speakerMuted;
    if (audioRef.current) audioRef.current.muted = next;
    if (videoRef.current) videoRef.current.muted = true;
    setSpeakerMuted(next);
  };

  const enableAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    setSpeakerMuted(false);
    try {
      await audio.play();
      setAudioPlaybackBlocked(false);
      setStatusText("Audio enabled");
    } catch {
      setAudioPlaybackBlocked(true);
      setStatusText("Audio is still blocked. Check your browser's site sound and media permissions.");
    }
  };

  const toggleScreenShare = async () => {
    if (!pc.current || !local.current || active?.call_type !== "video") return;
    if (screen.current) {
      const cameraTrack = local.current.getVideoTracks()[0];
      const sender = pc.current.getSenders().find(item => item.track?.kind === "video");
      if (sender && cameraTrack) await sender.replaceTrack(cameraTrack);
      screen.current.getTracks().forEach(track => track.stop());
      screen.current = null;
      setScreenSharing(false);
      return;
    }
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setStatusText("Screen sharing is not supported by this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 24 }, audio: false });
      const screenTrack = stream.getVideoTracks()[0];
      const sender = pc.current.getSenders().find(item => item.track?.kind === "video");
      if (!screenTrack || !sender) throw new Error("The screen-share track could not be attached.");
      await sender.replaceTrack(screenTrack);
      screen.current = stream;
      setScreenSharing(true);
      screenTrack.onended = () => {
        const cameraTrack = local.current?.getVideoTracks()[0];
        const activeSender = pc.current?.getSenders().find(item => item.track?.kind === "video");
        if (activeSender && cameraTrack) void activeSender.replaceTrack(cameraTrack);
        screen.current?.getTracks().forEach(track => track.stop());
        screen.current = null;
        setScreenSharing(false);
      };
    } catch (error) {
      setStatusText(error instanceof Error ? error.message : "Screen sharing was cancelled or unavailable.");
    }
  };

  const filteredHistory = useMemo(() => history.filter(call => {
    const otherId = call.caller_id === uid ? call.callee_id : call.caller_id;
    const matchesSearch = !historySearch || personName(otherId).toLowerCase().includes(historySearch.toLowerCase()) || call.status.includes(historySearch.toLowerCase());
    const matchesType = historyType === "all" || call.call_type === historyType;
    const matchesDirection = historyDirection === "all" || (historyDirection === "outgoing" ? call.caller_id === uid : call.callee_id === uid);
    return matchesSearch && matchesType && matchesDirection;
  }), [history, historySearch, historyType, historyDirection, uid, personName]);

  const remoteName = active ? personName(active.caller_id === uid ? active.callee_id : active.caller_id) : "";
  const isVideoCall = active?.call_type === "video";

  if (compact && !incoming && !active && !statusText) return null;

  const incomingCard = incoming && !active ? (
    <section className="khatter-incoming-call" role="alertdialog" aria-label="Incoming Khatter call">
      <div className="khatter-call-avatar"><span>{personName(incoming.caller_id).split(/\s+/).map(part => part[0]).slice(0, 2).join("").toUpperCase()}</span><i/></div>
      <div className="khatter-incoming-copy"><small>INCOMING {incoming.call_type.toUpperCase()} CALL</small><strong>{personName(incoming.caller_id)}</strong><span>Khatter team call</span></div>
      <div className="khatter-incoming-actions">
        <button type="button" className="khatter-call-accept" onClick={() => void acceptCall()}><CallIcon name="phone" size={17}/> Accept</button>
        <button type="button" className="khatter-call-decline" onClick={() => void declineCall()}><CallIcon name="end" size={16}/> Decline</button>
      </div>
    </section>
  ) : null;

  const activeCallCard = active ? (
    <section className={compact ? "khatter-active-call khatter-active-call-compact" : "khatter-active-call"} aria-label="Active Khatter call">
      <header className="khatter-active-call-header">
        <div><span className="khatter-call-live-dot"/><strong>{isVideoCall ? "Video call" : "Voice call"}</strong><small>{statusText || active.status}</small></div>
        <div className="khatter-call-duration"><CallIcon name="clock" size={14}/>{elapsed}</div>
      </header>
      {isVideoCall ? (
        <div className="khatter-call-video-stage">
          <video ref={videoRef} autoPlay playsInline muted className="khatter-remote-video"/>
          {!remoteStream && <div className="khatter-remote-placeholder"><span>{remoteName.split(/\s+/).map(part => part[0]).slice(0, 2).join("").toUpperCase()}</span><strong>Connecting to {remoteName}…</strong></div>}
          <div className="khatter-local-video-tile"><video ref={localVideoRef} autoPlay muted playsInline/><span>You</span></div>
        </div>
      ) : (
        <div className="khatter-voice-stage"><span className="khatter-voice-avatar"><CallIcon name="phone" size={28}/></span><strong>{remoteName}</strong><small>{statusText || "Secure voice call"}</small></div>
      )}
      <audio ref={audioRef} autoPlay playsInline className="khatter-remote-audio"/>
      <div className="khatter-call-controls" aria-label="Call controls">
        <button type="button" className={micMuted ? "is-muted" : ""} onClick={toggleMic} aria-label={micMuted ? "Unmute microphone" : "Mute microphone"} title={micMuted ? "Unmute microphone" : "Mute microphone"}><CallIcon name={micMuted ? "micOff" : "mic"}/><span>{micMuted ? "Unmute" : "Mute"}</span></button>
        {isVideoCall && <button type="button" className={cameraOff ? "is-muted" : ""} onClick={toggleCamera} aria-label={cameraOff ? "Turn camera on" : "Turn camera off"} title={cameraOff ? "Turn camera on" : "Turn camera off"}><CallIcon name={cameraOff ? "cameraOff" : "camera"}/><span>{cameraOff ? "Camera on" : "Camera off"}</span></button>}
        {isVideoCall && <button type="button" className={screenSharing ? "is-selected" : ""} onClick={() => void toggleScreenShare()} aria-label={screenSharing ? "Stop sharing screen" : "Share screen"} title={screenSharing ? "Stop sharing screen" : "Share screen"}><CallIcon name="share"/><span>{screenSharing ? "Stop share" : "Share"}</span></button>}
        {audioPlaybackBlocked && <button type="button" onClick={() => void enableAudio()} aria-label="Enable audio" title="Enable audio"><CallIcon name="volume"/><span>Enable audio</span></button>}
        <button type="button" className={speakerMuted ? "is-muted" : ""} onClick={toggleSpeaker} aria-label={speakerMuted ? "Unmute speaker" : "Mute speaker"} title={speakerMuted ? "Unmute speaker" : "Mute speaker"}><CallIcon name={speakerMuted ? "volumeOff" : "volume"}/><span>{speakerMuted ? "Unmute" : "Speaker"}</span></button>
        <button type="button" className="khatter-call-end" onClick={() => void endCall()} aria-label="End call" title="End call"><CallIcon name="end"/><span>End</span></button>
      </div>
      {relayAvailable === false && <p className="khatter-call-network-note">Direct network routing is in use. Calls on restrictive networks may need the secure relay.</p>}
    </section>
  ) : null;

  if (compact) {
    return <div className="khatter-call-overlay">{incomingCard}{activeCallCard}{statusText && !active && !incoming && <p className="khatter-call-status-toast" role="status">{statusText}</p>}</div>;
  }

  return (
    <section id="khatter-calling" className="khatter-calling-workspace">
      <div className="khatter-calling-heading"><span className="khatter-call-heading-icon"><CallIcon name="phone" size={19}/></span><div><p>KHATTER · CALLING</p><h2>Voice &amp; video calls</h2><span>Call active team members directly from your workspace.</span></div></div>
      <div className="khatter-call-start-panel">
        <label>Team member<select value={personId} onChange={event => setPersonId(event.target.value)}><option value="">Choose a team member</option>{members.filter(member => member.is_active && member.auth_user_id && member.auth_user_id !== uid).map(member => <option key={member.auth_user_id!} value={member.auth_user_id!}>{member.display_name} · {member.email}</option>)}</select></label>
        <label>Call type<select value={kind} onChange={event => setKind(event.target.value as CallType)}><option value="voice">Voice call</option><option value="video">Video call</option></select></label>
        <button type="button" className="khatter-call-start-button" disabled={!personId || !!active || !!incoming} onClick={() => void startCall()}><CallIcon name={kind === "voice" ? "phone" : "video"} size={16}/> Start {kind} call</button>
      </div>
      {statusText && !active && !incoming && <p className="khatter-call-inline-status" role="status">{statusText}</p>}
      {incomingCard}
      {activeCallCard}
      <section className="khatter-call-history">
        <div className="khatter-call-history-heading"><div><p>CALL ACTIVITY</p><h3>Call history</h3><span>{history.length} recent incoming and outgoing calls</span></div><span className="khatter-call-history-icon"><CallIcon name="clock" size={17}/></span></div>
        <div className="khatter-call-filters">
          <label className="khatter-call-search"><CallIcon name="arrow" size={14}/><input aria-label="Search call history" value={historySearch} onChange={event => setHistorySearch(event.target.value)} placeholder="Search team member or status…"/></label>
          <select aria-label="Filter call type" value={historyType} onChange={event => setHistoryType(event.target.value as "all" | CallType)}><option value="all">All call types</option><option value="voice">Voice calls</option><option value="video">Video calls</option></select>
          <select aria-label="Filter call direction" value={historyDirection} onChange={event => setHistoryDirection(event.target.value as "all" | "incoming" | "outgoing")}><option value="all">All directions</option><option value="incoming">Incoming</option><option value="outgoing">Outgoing</option></select>
        </div>
        <div className="khatter-call-history-list">
          {filteredHistory.length ? filteredHistory.map(call => {
            const other = personName(call.caller_id === uid ? call.callee_id : call.caller_id);
            const duration = call.answered_at ? formatDuration(call.answered_at, call.ended_at) : "Not answered";
            return <article key={call.id}>
              <span className={"khatter-history-kind " + call.call_type}><CallIcon name={call.call_type === "video" ? "video" : "phone"} size={16}/></span>
              <div className="khatter-history-main"><strong>{other}</strong><span>{call.caller_id === uid ? "Outgoing" : "Incoming"} {call.call_type} call · {new Date(call.created_at).toLocaleString("en-NZ", { dateStyle: "medium", timeStyle: "short" })}</span></div>
              <span className={"khatter-history-status " + call.status}>{call.status}</span>
              <small>{duration}</small>
            </article>;
          }) : <div className="khatter-call-empty"><CallIcon name="phone" size={22}/><strong>{history.length ? "No matching calls" : "No calls recorded yet"}</strong><span>{history.length ? "Change the filters to see more call activity." : "Your incoming and outgoing calls will appear here."}</span></div>}
        </div>
      </section>
    </section>
  );
}
