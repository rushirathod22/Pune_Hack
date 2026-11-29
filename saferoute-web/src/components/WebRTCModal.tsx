import React, { useEffect, useRef, useState } from 'react';
import { Video, VideoOff, Mic, MicOff, PhoneOff } from 'lucide-react';

interface WebRTCModalProps {
  emergencyId: string;
  userName: string;
  onClose: () => void;
}

export const WebRTCModal: React.FC<WebRTCModalProps> = ({ emergencyId, userName, onClose }) => {
  const [status, setStatus] = useState<'requesting' | 'connected' | 'error'>('requesting');
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    let active = true;
    const wsBase = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000';

    async function startCall() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        const ws = new WebSocket(`${wsBase}/ws/webrtc/${emergencyId}`);
        wsRef.current = ws;

        const pc = new RTCPeerConnection({
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
        });
        pcRef.current = pc;

        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        pc.ontrack = (event) => {
          if (remoteVideoRef.current && event.streams[0]) {
            remoteVideoRef.current.srcObject = event.streams[0];
            setStatus('connected');
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'candidate', candidate: event.candidate }));
          }
        };

        ws.onopen = async () => {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          ws.send(JSON.stringify({ type: 'offer', sdp: offer }));
        };

        ws.onmessage = async (msg) => {
          const data = JSON.parse(msg.data);
          if (data.type === 'answer') {
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            setStatus('connected');
          } else if (data.type === 'offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            ws.send(JSON.stringify({ type: 'answer', sdp: answer }));
            setStatus('connected');
          } else if (data.type === 'candidate' && data.candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
          }
        };
      } catch (err: any) {
        setStatus('error');
        setErrorMsg(
          err?.message || 'Camera or microphone permission denied. WebRTC requires media permissions.'
        );
      }
    }

    startCall();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      wsRef.current?.close();
      pcRef.current?.close();
    };
  }, [emergencyId]);

  const toggleMic = () => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => (t.enabled = micMuted));
      setMicMuted(!micMuted);
    }
  };

  const toggleCam = () => {
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((t) => (t.enabled = camOff));
      setCamOff(!camOff);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: 16,
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: 16,
          maxWidth: 640,
          width: '100%',
          padding: 24,
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
            Live WebRTC Connection — {userName}
          </h3>
          <span style={{ fontSize: '0.8rem', color: '#475569' }}>
            {status === 'requesting'
              ? 'Waiting for user consent / peer answer...'
              : status === 'connected'
              ? 'Peer Connected'
              : 'Connection Notice'}
          </span>
        </div>

        <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: 16 }}>
          Audio and video are transmitted peer-to-peer and are <strong>not recorded</strong> by default.
          The mobile user must accept the connection request on their device.
        </p>

        {status === 'error' ? (
          <div style={{ padding: 16, background: '#ffebee', color: '#c62828', borderRadius: 10, marginBottom: 16 }}>
            {errorMsg}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div style={{ background: '#0f172a', borderRadius: 10, overflow: 'hidden', position: 'relative', height: 200 }}>
              <video ref={localVideoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <span style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: '0.75rem', padding: '2px 8px', borderRadius: 4 }}>
                You (Trusted Contact)
              </span>
            </div>
            <div style={{ background: '#0f172a', borderRadius: 10, overflow: 'hidden', position: 'relative', height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video ref={remoteVideoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {status !== 'connected' && (
                <span style={{ color: '#94a3b8', fontSize: '0.8rem', position: 'absolute' }}>
                  Waiting for peer stream...
                </span>
              )}
              <span style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: '0.75rem', padding: '2px 8px', borderRadius: 4 }}>
                {userName}
              </span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          <button className="btn btn-outline" onClick={toggleMic}>
            {micMuted ? <MicOff size={18} /> : <Mic size={18} />}
            <span>{micMuted ? 'Unmute' : 'Mute'}</span>
          </button>
          <button className="btn btn-outline" onClick={toggleCam}>
            {camOff ? <VideoOff size={18} /> : <Video size={18} />}
            <span>{camOff ? 'Start Video' : 'Stop Video'}</span>
          </button>
          <button className="btn btn-danger" onClick={onClose}>
            <PhoneOff size={18} />
            <span>Disconnect</span>
          </button>
        </div>
      </div>
    </div>
  );
};
