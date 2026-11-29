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
      {/* AI Calling Agent Card */}
      <div className="card-dark">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 260 }}>
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: '50%',
                padding: 3,
                background: 'linear-gradient(135deg, #a855f7, #38bdf8)',
                boxShadow: calling || twilioLoading
                  ? '0 0 28px rgba(168, 85, 247, 0.9)'
                  : '0 0 16px rgba(124, 58, 237, 0.45)',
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
            <div>
              <div style={{ fontSize: '0.78rem', color: '#a5b4fc', fontWeight: 600, textTransform: 'uppercase' }}>
                Sathi AI Calling Agent (On Behalf of Victim)
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: 4 }}>
                Target: {contactName} ({contactPhone})
              </h3>
              <p style={{ fontSize: '0.84rem', color: '#cbd5e1', marginTop: 4 }}>
                Sathi calls and sends live location via Twilio + Browser Voice so you stay silent.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="btn btn-safe"
              onClick={handleRealTwilioCall}
              disabled={twilioLoading}
            >
              <PhoneCall size={16} />
              <span>{twilioLoading ? 'Dialing via Twilio...' : 'Place Real Twilio Call'}</span>
            </button>

            {!calling ? (
              <button className="btn btn-danger" onClick={() => handleStartAICall(visionResult?.analyzed ? visionResult.observation : undefined)}>
                <Volume2 size={16} />
                <span>Simulate Browser Voice</span>
              </button>
            ) : (
              <button className="btn btn-outline" style={{ color: '#fff', borderColor: '#fff' }} onClick={handleStopCall}>
                <Square size={15} />
                <span>Stop Voice</span>
              </button>
            )}
          </div>
        </div>

        {twilioResult && (
          <div
            style={{
              marginTop: 12,
              padding: 10,
              borderRadius: 8,
              fontSize: '0.84rem',
              background: twilioResult.success ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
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
            background: 'rgba(255,255,255,0.08)',
            borderRadius: 10,
            fontSize: '0.85rem',
            color: '#e2e8f0',
          }}
        >
          <strong>AI Spoken Script Preview:</strong> "{buildCallScript(visionResult?.analyzed ? visionResult.observation : undefined)}"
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
