import React, { useRef, useState } from 'react';
import { PhoneCall, Camera, CameraOff, Sparkles, Volume2, Square } from 'lucide-react';
import { analyzeCameraFrame, triggerTwilioCall } from '../api';
import type { TrustedContact, VisionAnalysisResponse } from '../types';

interface Props {
  emergencyId: string;
  token: string;
  userName: string;
  address?: string;
  lat?: number;
  lng?: number;
  primaryContact?: TrustedContact;
}

export const AICallAndVisionPanel: React.FC<Props> = ({
  emergencyId,
  token,
  userName,
  address,
  lat,
  lng,
  primaryContact,
}) => {
  const [calling, setCalling] = useState(false);
  const [twilioLoading, setTwilioLoading] = useState(false);
  const [twilioResult, setTwilioResult] = useState<{
    success: boolean;
    mode: string;
    to: string;
    call_sid?: string;
    status: string;
    error?: string;
    sms?: { success: boolean; sid?: string; status: string; error?: string } | null;
    whatsapp?: { success: boolean; sid?: string; status: string; error?: string } | null;
  } | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [visionPrompt, setVisionPrompt] = useState('Describe surroundings and check if a hand distress gesture is visible.');
  const [visionResult, setVisionResult] = useState<VisionAnalysisResponse | null>(null);
  const [camError, setCamError] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const contactName = primaryContact?.name || 'Primary Emergency Contact';
  const contactPhone = primaryContact?.phone || '+91 9545696585';

  const buildCallScript = (extraObservation?: string) => {
    const locText = address
      ? `near ${address}`
      : lat && lng
      ? `at latitude ${lat.toFixed(4)}, longitude ${lng.toFixed(4)}`
      : 'currently updating';
    let script = `Hello ${contactName}. This is Sathi AI calling on behalf of ${userName}. ${userName} may be in danger and triggered a silent alert because they cannot speak safely right now. Their latest verified location is ${locText}.`;
    if (extraObservation) {
      script += ` Visual context from their camera: ${extraObservation}`;
    }
    return script;
  };

  const handleStartAICall = (extraObservation?: string) => {
    setCalling(true);
    const script = buildCallScript(extraObservation);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(script);
      u.rate = 0.96;
      u.onend = () => setCalling(false);
      window.speechSynthesis.speak(u);
    }
  };

  const handleStopCall = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setCalling(false);
  };

  const handleRealTwilioCall = async () => {
    setTwilioLoading(true);
    setTwilioResult(null);
    try {
      const script = buildCallScript(visionResult?.analyzed ? visionResult.observation : undefined);
      const res = await triggerTwilioCall(token, contactPhone, script);
      setTwilioResult(res);
    } catch (err: any) {
      setTwilioResult({
        success: false,
        mode: 'ERROR',
        to: contactPhone,
        status: 'FAILED',
        error: err?.message || 'Backend unreachable.',
      });
    } finally {
      setTwilioLoading(false);
    }
  };

  const handleToggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraOn(false);
      return;
    }
    setCamError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err: any) {
      setCamError(err?.message || 'Camera permission denied.');
    }
  };

  const handleAnalyzeFrame = async () => {
    if (!videoRef.current) return;
    setAnalyzing(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);

      const res = await analyzeCameraFrame(emergencyId, token, dataUrl, visionPrompt);
      setVisionResult(res);
    } catch {
      setVisionResult({
        analyzed: false,
        provider: 'error',
        observation: 'Failed to send frame to backend.',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Sathi AI Calling Screen matching Sathi AI visual style */}
      <div
        style={{
          background: 'radial-gradient(circle at 50% 25%, #231955 0%, #0d0f28 70%, #090b1d 100%)',
          color: '#ffffff',
          borderRadius: 24,
          padding: '28px 24px',
          border: '1px solid rgba(168, 85, 247, 0.35)',
          boxShadow: '0 20px 44px rgba(11, 13, 33, 0.45)',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '0.76rem', color: '#c4b5fd', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
          SafeRoute Sathi • AI Calling Agent
        </div>
        <div style={{ fontSize: '1.12rem', fontWeight: 700, color: '#f8fafc', marginBottom: 18 }}>
          Calling {contactName} ({contactPhone})
        </div>

        {/* Waveform + Glowing Circular Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 42 }}>
            {[0, 0.15, 0.3, 0.1].map((delay, i) => (
              <div
                key={`wl-${i}`}
                className={`sathi-wave-bar ${calling || twilioLoading ? 'active' : ''}`}
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </div>

          <div
            style={{
              width: 148,
              height: 148,
              borderRadius: '50%',
              padding: 4,
              background: 'linear-gradient(135deg, #c084fc 0%, #7c3aed 55%, #38bdf8 100%)',
              boxShadow: calling || twilioLoading
                ? '0 0 40px rgba(168, 85, 247, 0.95)'
                : '0 0 24px rgba(124, 58, 237, 0.55)',
              flexShrink: 0,
            }}
          >
            <img
              src="/sathi-avatar.jpg"
              alt="Sathi AI Safety Companion"
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 42 }}>
            {[0.2, 0.05, 0.25, 0.15].map((delay, i) => (
              <div
                key={`wr-${i}`}
                className={`sathi-wave-bar ${calling || twilioLoading ? 'active' : ''}`}
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </div>
        </div>

        {/* Frosted Purple Pill matching avatar badge */}
        <div
          style={{
            display: 'inline-block',
            padding: '10px 20px',
            borderRadius: 999,
            background: 'rgba(124, 58, 237, 0.24)',
            border: '1px solid rgba(192, 132, 252, 0.45)',
            backdropFilter: 'blur(8px)',
            fontSize: '0.88rem',
            color: '#f3e8ff',
            marginBottom: 22,
          }}
        >
          <strong>I&apos;m Sathi.</strong> Your AI Safety Companion — speaking live location on your behalf.
        </div>

        {/* Circular Call Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
          <button
            className="btn btn-safe"
            style={{ borderRadius: 999, padding: '12px 22px', boxShadow: '0 8px 20px rgba(16, 185, 129, 0.35)' }}
            onClick={handleRealTwilioCall}
            disabled={twilioLoading}
          >
            <PhoneCall size={17} />
            <span>{twilioLoading ? 'Dialing Twilio...' : 'Call + Auto Location'}</span>
          </button>

          {!calling ? (
            <button
              className="btn btn-primary"
              style={{ borderRadius: 999, padding: '12px 22px', boxShadow: '0 8px 20px rgba(124, 58, 237, 0.4)' }}
              onClick={() => handleStartAICall(visionResult?.analyzed ? visionResult.observation : undefined)}
            >
              <Volume2 size={17} />
              <span>Speak AI Script</span>
            </button>
          ) : (
            <button
              className="btn btn-danger"
              style={{ borderRadius: 999, padding: '12px 22px' }}
              onClick={handleStopCall}
            >
              <Square size={15} />
              <span>End Voice</span>
            </button>
          )}
        </div>

        {twilioResult && (
          <div
            style={{
              marginTop: 10,
              padding: 12,
              borderRadius: 12,
              fontSize: '0.84rem',
              textAlign: 'left',
              background: twilioResult.success ? 'rgba(16, 185, 129, 0.18)' : 'rgba(239, 68, 68, 0.18)',
              border: `1px solid ${twilioResult.success ? '#34d399' : '#f87171'}`,
              color: '#ffffff',
            }}
          >
            {twilioResult.success ? (
              <>
                <strong>Twilio Call Dispatched!</strong> To: {twilioResult.to} • Status: {twilioResult.status} • Call SID:{' '}
                <code>{twilioResult.call_sid}</code>
              </>
            ) : (
              <>
                <strong>Twilio Status ({twilioResult.mode}):</strong> {twilioResult.error}
              </>
            )}
            {twilioResult.sms && (
              <div style={{ marginTop: 6, fontSize: '0.8rem' }}>
                <strong>Auto SMS Live Location:</strong>{' '}
                {twilioResult.sms.success
                  ? `Sent (${twilioResult.sms.status}) • SID: ${twilioResult.sms.sid}`
                  : `Failed (${twilioResult.sms.error})`}
              </div>
            )}
            {twilioResult.whatsapp && (
              <div style={{ marginTop: 4, fontSize: '0.8rem' }}>
                <strong>Auto WhatsApp Live Location:</strong>{' '}
                {twilioResult.whatsapp.success
                  ? `Sent (${twilioResult.whatsapp.status}) • SID: ${twilioResult.whatsapp.sid}`
                  : `Failed (${twilioResult.whatsapp.error})`}
              </div>
            )}
          </div>
        )}

        <div
          style={{
            marginTop: 14,
            padding: 12,
            background: 'rgba(255,255,255,0.06)',
            borderRadius: 12,
            fontSize: '0.82rem',
            color: '#cbd5e1',
            textAlign: 'left',
          }}
        >
          <strong>AI Spoken Script:</strong> &quot;{buildCallScript(visionResult?.analyzed ? visionResult.observation : undefined)}&quot;
        </div>
      </div>

      {/* Optional User-Consented Camera + Gemini Vision */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>
            <Camera size={19} color="#7c3aed" />
            <span>Optional Silent Camera & Gemini Vision Context</span>
          </div>
          <button className={`btn ${cameraOn ? 'btn-danger' : 'btn-primary'}`} onClick={handleToggleCamera}>
            {cameraOn ? <CameraOff size={16} /> : <Camera size={16} />}
            <span>{cameraOn ? 'Turn Off Camera' : 'Allow Camera (User Consent)'}</span>
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
          Camera is strictly off until you explicitly enable it. Show a 1-finger hand signal or your surroundings so Gemini Vision can describe what is visible to your trusted contact.
        </p>

        {camError && (
          <div style={{ padding: 10, background: '#fee2e2', color: '#b91c1c', borderRadius: 8, fontSize: '0.85rem', marginBottom: 12 }}>
            {camError}
          </div>
        )}

        {cameraOn && (
          <div>
            <div style={{ background: '#0f172a', borderRadius: 12, overflow: 'hidden', maxHeight: 280, marginBottom: 12 }}>
              <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', maxHeight: 280, objectFit: 'cover' }} />
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                type="text"
                className="chat-input"
                value={visionPrompt}
                onChange={(e) => setVisionPrompt(e.target.value)}
                placeholder="Ask Gemini about what is visible..."
              />
              <button className="btn btn-primary" onClick={handleAnalyzeFrame} disabled={analyzing}>
                <Sparkles size={16} />
                <span>{analyzing ? 'Analyzing...' : 'Analyze Frame (Gemini)'}</span>
              </button>
            </div>
          </div>
        )}

        {visionResult && (
          <div
            style={{
              padding: 14,
              borderRadius: 10,
              background: visionResult.analyzed ? '#f5f3ff' : '#fffbeb',
              border: `1px solid ${visionResult.analyzed ? '#ddd6fe' : '#fde68a'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <strong style={{ fontSize: '0.85rem', color: '#7c3aed' }}>
                Gemini Vision ({visionResult.provider})
              </strong>
              {visionResult.analyzed && (
                <button
                  className="btn btn-outline"
                  style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                  onClick={() => handleStartAICall(visionResult.observation)}
                >
                  <Volume2 size={13} />
                  <span>Speak to Contact</span>
                </button>
              )}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-main)' }}>{visionResult.observation}</p>
          </div>
        )}
      </div>
    </div>
  );
};
