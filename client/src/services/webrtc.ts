import { socketService } from './socket';

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' }
  ]
};

export class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private onRemoteStreamCallback: ((stream: MediaStream) => void) | null = null;
  private onConnectionStateChangeCallback: ((state: RTCPeerConnectionState) => void) | null = null;
  private pendingCandidates: RTCIceCandidateInit[] = [];

  constructor() {
    this.remoteStream = new MediaStream();
  }

  public setOnRemoteStream(cb: (stream: MediaStream) => void) {
    this.onRemoteStreamCallback = cb;
  }

  public setOnConnectionStateChange(cb: (state: RTCPeerConnectionState) => void) {
    this.onConnectionStateChangeCallback = cb;
  }

  public async startLocalStream(video = true, audio = true): Promise<MediaStream | null> {
    try {
      if (this.localStream) {
        return this.localStream;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: video
          ? {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              facingMode: 'user'
            }
          : false,
        audio: audio
          ? {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          : false
      });

      this.localStream = stream;
      return stream;
    } catch (err) {
      console.warn('Could not access real camera/microphone (permissions or device missing):', err);
      return null;
    }
  }

  public getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  public setFilteredStream(filteredStream: MediaStream) {
    if (!this.peerConnection) return;
    const videoTrack = filteredStream.getVideoTracks()[0];
    if (!videoTrack) return;

    const sender = this.peerConnection.getSenders().find((s) => s.track && s.track.kind === 'video');
    if (sender) {
      sender.replaceTrack(videoTrack);
    }
  }

  public restoreOriginalStream() {
    if (!this.peerConnection || !this.localStream) return;
    const originalVideoTrack = this.localStream.getVideoTracks()[0];
    if (!originalVideoTrack) return;

    const sender = this.peerConnection.getSenders().find((s) => s.track && s.track.kind === 'video');
    if (sender) {
      sender.replaceTrack(originalVideoTrack);
    }
  }

  public toggleVideo(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((track) => {
        track.enabled = enabled;
      });
    }
  }

  public toggleAudio(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = enabled;
      });
    }
  }

  public initPeerConnection(roomCode: string): RTCPeerConnection {
    if (this.peerConnection) {
      return this.peerConnection;
    }

    const pc = new RTCPeerConnection(ICE_SERVERS);
    this.peerConnection = pc;

    // Attach local stream tracks to connection
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!);
      });
    }

    // Handle remote tracks
    pc.ontrack = (event) => {
      console.log('✨ Received remote WebRTC track:', event.track.kind);
      if (!this.remoteStream) {
        this.remoteStream = new MediaStream();
      }
      this.remoteStream.addTrack(event.track);

      if (this.onRemoteStreamCallback) {
        this.onRemoteStreamCallback(this.remoteStream);
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketService.sendWebrtcCandidate(roomCode, event.candidate.toJSON());
      }
    };

    // Connection state changes
    pc.onconnectionstatechange = () => {
      console.log('WebRTC connection state:', pc.connectionState);
      if (this.onConnectionStateChangeCallback) {
        this.onConnectionStateChangeCallback(pc.connectionState);
      }
    };

    return pc;
  }

  public async createOffer(roomCode: string): Promise<void> {
    const pc = this.initPeerConnection(roomCode);
    const offer = await pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true
    });
    await pc.setLocalDescription(offer);
    socketService.sendWebrtcOffer(roomCode, offer);
  }

  public async handleOffer(roomCode: string, offer: RTCSessionDescriptionInit): Promise<void> {
    const pc = this.initPeerConnection(roomCode);
    await pc.setRemoteDescription(new RTCSessionDescription(offer));

    // Process queued candidates
    while (this.pendingCandidates.length > 0) {
      const cand = this.pendingCandidates.shift();
      if (cand) {
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      }
    }

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socketService.sendWebrtcAnswer(roomCode, answer);
  }

  public async handleAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerConnection) return;
    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));

    // Process queued candidates
    while (this.pendingCandidates.length > 0) {
      const cand = this.pendingCandidates.shift();
      if (cand) {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(cand));
      }
    }
  }

  public async handleCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (this.peerConnection && this.peerConnection.remoteDescription) {
      await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    } else {
      this.pendingCandidates.push(candidate);
    }
  }

  public close() {
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }
    this.remoteStream = null;
    this.pendingCandidates = [];
  }
}

export const webrtcService = new WebRTCService();
