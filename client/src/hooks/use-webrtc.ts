import { useRef, useCallback, useState, useEffect } from 'react';

export interface UseWebRTCReturn {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isLocalVideoEnabled: boolean;
  isLocalAudioEnabled: boolean;
  isScreenSharing: boolean;
  createOffer: () => Promise<RTCSessionDescriptionInit | null>;
  createAnswer: (offer: RTCSessionDescriptionInit) => Promise<RTCSessionDescriptionInit | null>;
  setRemoteDescription: (description: RTCSessionDescriptionInit) => Promise<void>;
  addIceCandidate: (candidate: RTCIceCandidateInit) => Promise<void>;
  toggleVideo: () => void;
  toggleAudio: () => void;
  toggleScreenShare: () => Promise<void>;
  disconnect: () => void;
  onIceCandidate?: (candidate: RTCIceCandidate) => void;
  onRemoteStream?: (stream: MediaStream) => void;
}

export function useWebRTC(): UseWebRTCReturn {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isLocalVideoEnabled, setIsLocalVideoEnabled] = useState(true);
  const [isLocalAudioEnabled, setIsLocalAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const onIceCandidateRef = useRef<((candidate: RTCIceCandidate) => void) | undefined>();
  const onRemoteStreamRef = useRef<((stream: MediaStream) => void) | undefined>();

  const initializePeerConnection = useCallback(() => {
    if (peerConnection.current) return;
    
    peerConnection.current = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
      ],
      iceCandidatePoolSize: 10,
      iceTransportPolicy: 'all',
      bundlePolicy: 'balanced',
      rtcpMuxPolicy: 'require',
    });

    peerConnection.current.onicecandidate = (event) => {
      if (event.candidate && onIceCandidateRef.current) {
        console.log('ICE candidate generated:', event.candidate);
        onIceCandidateRef.current(event.candidate);
      }
    };

    peerConnection.current.ontrack = (event) => {
      console.log('Remote track received:', event);
      const [stream] = event.streams;
      setRemoteStream(stream);
      if (onRemoteStreamRef.current) {
        onRemoteStreamRef.current(stream);
      }
    };

    peerConnection.current.onconnectionstatechange = () => {
      console.log('Peer connection state:', peerConnection.current?.connectionState);
    };

    peerConnection.current.oniceconnectionstatechange = () => {
      console.log('ICE connection state:', peerConnection.current?.iceConnectionState);
    };

    peerConnection.current.onicegatheringstatechange = () => {
      console.log('ICE gathering state:', peerConnection.current?.iceGatheringState);
    };
  }, []);

  const getUserMedia = useCallback(async () => {
    try {
      // Check if media devices are available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('미디어 장치가 지원되지 않습니다');
      }

      // Request camera and microphone permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      console.log('Media stream obtained:', stream);
      setLocalStream(stream);
      return stream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      
      // Try with basic constraints if detailed ones fail
      try {
        const basicStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        console.log('Basic media stream obtained:', basicStream);
        setLocalStream(basicStream);
        return basicStream;
      } catch (basicError) {
        console.error('Basic media access also failed:', basicError);
        throw basicError;
      }
    }
  }, []);

  const createOffer = useCallback(async (): Promise<RTCSessionDescriptionInit | null> => {
    if (!peerConnection.current || !localStream) return null;
    
    try {
      console.log('Creating WebRTC offer with optimized settings...');
      
      // Add local stream tracks to peer connection
      localStream.getTracks().forEach(track => {
        console.log('Adding track to peer connection:', track.kind);
        peerConnection.current!.addTrack(track, localStream);
      });

      const offer = await peerConnection.current.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });
      
      await peerConnection.current.setLocalDescription(offer);
      console.log('Offer created and local description set');
      return offer;
    } catch (error) {
      console.error('Error creating offer:', error);
      return null;
    }
  }, [localStream]);

  const createAnswer = useCallback(async (offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit | null> => {
    if (!peerConnection.current || !localStream) return null;
    
    try {
      console.log('Creating WebRTC answer...');
      
      // Add local stream tracks to peer connection
      localStream.getTracks().forEach(track => {
        console.log('Adding track to peer connection:', track.kind);
        peerConnection.current!.addTrack(track, localStream);
      });

      await peerConnection.current.setRemoteDescription(offer);
      const answer = await peerConnection.current.createAnswer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });
      
      await peerConnection.current.setLocalDescription(answer);
      console.log('Answer created and local description set');
      return answer;
    } catch (error) {
      console.error('Error creating answer:', error);
      return null;
    }
  }, [localStream]);

  const setRemoteDescription = useCallback(async (description: RTCSessionDescriptionInit) => {
    if (!peerConnection.current) return;
    
    try {
      await peerConnection.current.setRemoteDescription(description);
    } catch (error) {
      console.error('Error setting remote description:', error);
    }
  }, []);

  const addIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    if (!peerConnection.current) return;
    
    try {
      await peerConnection.current.addIceCandidate(candidate);
    } catch (error) {
      console.error('Error adding ice candidate:', error);
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsLocalVideoEnabled(videoTrack.enabled);
        console.log('Video track toggled:', videoTrack.enabled);
        
        // Force refresh of video elements
        const videoElements = document.querySelectorAll('video');
        videoElements.forEach(video => {
          if (video.srcObject === localStream) {
            video.load();
            video.play().catch(e => console.log('Video reload failed:', e));
          }
        });
      }
    }
  }, [localStream]);

  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsLocalAudioEnabled(audioTrack.enabled);
      }
    }
  }, [localStream]);

  const toggleScreenShare = useCallback(async () => {
    if (!peerConnection.current) return;

    try {
      if (!isScreenSharing) {
        // Start screen sharing
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
        
        // Replace video track
        const videoTrack = screenStream.getVideoTracks()[0];
        const sender = peerConnection.current.getSenders().find(s => 
          s.track && s.track.kind === 'video'
        );
        
        if (sender) {
          await sender.replaceTrack(videoTrack);
        }
        
        setIsScreenSharing(true);
        
        // Handle screen share end
        videoTrack.onended = async () => {
          setIsScreenSharing(false);
          // Restore camera
          if (localStream) {
            const cameraTrack = localStream.getVideoTracks()[0];
            if (sender && cameraTrack) {
              await sender.replaceTrack(cameraTrack);
            }
          }
        };
      } else {
        // Stop screen sharing and restore camera
        if (localStream) {
          const cameraTrack = localStream.getVideoTracks()[0];
          const sender = peerConnection.current.getSenders().find(s => 
            s.track && s.track.kind === 'video'
          );
          
          if (sender && cameraTrack) {
            await sender.replaceTrack(cameraTrack);
          }
        }
        setIsScreenSharing(false);
      }
    } catch (error) {
      console.error('Error toggling screen share:', error);
    }
  }, [isScreenSharing, localStream]);

  const disconnect = useCallback(() => {
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }
    setRemoteStream(null);
  }, []);

  // Initialize enhanced media stream and peer connection
  useEffect(() => {
    const initializeMedia = async () => {
      try {
        // Enhanced media constraints for better compatibility
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            width: { min: 320, ideal: 640, max: 1280 },
            height: { min: 240, ideal: 480, max: 720 },
            facingMode: 'user',
            frameRate: { ideal: 30, max: 60 }
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          },
        });
        setLocalStream(stream);
        console.log('Enhanced media stream obtained:', stream);
        console.log('Video tracks:', stream.getVideoTracks().map(t => ({ label: t.label, enabled: t.enabled, readyState: t.readyState })));
        console.log('Audio tracks:', stream.getAudioTracks().map(t => ({ label: t.label, enabled: t.enabled, readyState: t.readyState })));
        
        // Ensure video track is enabled
        stream.getVideoTracks().forEach(track => {
          track.enabled = true;
          console.log('Video track enabled:', track.enabled);
        });
      } catch (error) {
        console.error('Error accessing media devices:', error);
        // Fallback to basic constraints
        try {
          const fallbackStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          setLocalStream(fallbackStream);
          console.log('Fallback media stream obtained:', fallbackStream);
          
          // Ensure fallback video track is enabled
          fallbackStream.getVideoTracks().forEach(track => {
            track.enabled = true;
            console.log('Fallback video track enabled:', track.enabled);
          });
        } catch (fallbackError) {
          console.error('Fallback media access also failed:', fallbackError);
        }
      }
    };

    initializeMedia();
    initializePeerConnection();
    
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (peerConnection.current) {
        peerConnection.current.close();
      }
    };
  }, [initializePeerConnection]);

  return {
    localStream,
    remoteStream,
    isLocalVideoEnabled,
    isLocalAudioEnabled,
    isScreenSharing,
    createOffer,
    createAnswer,
    setRemoteDescription,
    addIceCandidate,
    toggleVideo,
    toggleAudio,
    toggleScreenShare,
    disconnect,
    get onIceCandidate() { return onIceCandidateRef.current; },
    set onIceCandidate(callback) { onIceCandidateRef.current = callback; },
    get onRemoteStream() { return onRemoteStreamRef.current; },
    set onRemoteStream(callback) { onRemoteStreamRef.current = callback; },
  };
}
