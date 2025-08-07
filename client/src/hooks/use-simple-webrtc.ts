import { useRef, useCallback, useState, useEffect } from 'react';

export interface UseSimpleWebRTCReturn {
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
  initializePeerConnection: () => void;
  onIceCandidate?: (candidate: RTCIceCandidate) => void;
  onRemoteStream?: (stream: MediaStream) => void;
  onConnectionStateChange?: (state: string) => void;
}

export function useSimpleWebRTC(): UseSimpleWebRTCReturn {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isLocalVideoEnabled, setIsLocalVideoEnabled] = useState(true);
  const [isLocalAudioEnabled, setIsLocalAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const onIceCandidateRef = useRef<((candidate: RTCIceCandidate) => void) | undefined>();
  const onRemoteStreamRef = useRef<((stream: MediaStream) => void) | undefined>();
  const onConnectionStateChangeRef = useRef<((state: string) => void) | undefined>();

  // 간단하고 안정적인 미디어 스트림 초기화
  useEffect(() => {
    const initializeMedia = async () => {
      try {
        console.log('미디어 스트림 초기화 시작');
        
        // 가장 기본적인 설정으로 시작
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: true
        });
        
        console.log('Enhanced media stream obtained:', stream);
        console.log('Video tracks:', stream.getVideoTracks().map(track => ({ label: track.label, enabled: track.enabled, readyState: track.readyState })));
        console.log('Audio tracks:', stream.getAudioTracks().map(track => ({ label: track.label, enabled: track.enabled, readyState: track.readyState })));
        
        setLocalStream(stream);
        setIsLocalVideoEnabled(true);
        setIsLocalAudioEnabled(true);
        
      } catch (error) {
        console.error('미디어 스트림 초기화 실패:', error);
        
        // 비디오만 시도
        try {
          const videoStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
          console.log('비디오만 스트림 획득 성공');
          setLocalStream(videoStream);
          setIsLocalVideoEnabled(true);
          setIsLocalAudioEnabled(false);
          
        } catch (videoError) {
          console.error('비디오 스트림도 실패:', videoError);
          // 완전히 실패해도 앱은 계속 실행되도록 함
        }
      }
    };
    
    initializeMedia();
  }, []);

  const initializePeerConnection = useCallback(() => {
    if (peerConnection.current) {
      peerConnection.current.close();
    }
    
    console.log('새로운 피어 연결 생성');
    peerConnection.current = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
      ],
    });
    
    // 로컬 스트림 추가
    if (localStream) {
      localStream.getTracks().forEach(track => {
        peerConnection.current!.addTrack(track, localStream);
      });
    }

    peerConnection.current.onicecandidate = (event) => {
      if (event.candidate && onIceCandidateRef.current) {
        onIceCandidateRef.current(event.candidate);
      }
    };

    peerConnection.current.ontrack = (event) => {
      const [stream] = event.streams;
      setRemoteStream(stream);
      if (onRemoteStreamRef.current) {
        onRemoteStreamRef.current(stream);
      }
    };

    peerConnection.current.onconnectionstatechange = () => {
      const state = peerConnection.current?.connectionState;
      if (onConnectionStateChangeRef.current) {
        onConnectionStateChangeRef.current(state || 'unknown');
      }
    };
  }, [localStream]);

  const createOffer = useCallback(async (): Promise<RTCSessionDescriptionInit | null> => {
    if (!peerConnection.current) return null;
    
    try {
      const offer = await peerConnection.current.createOffer();
      await peerConnection.current.setLocalDescription(offer);
      return offer;
    } catch (error) {
      console.error('Error creating offer:', error);
      return null;
    }
  }, []);

  const createAnswer = useCallback(async (offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit | null> => {
    if (!peerConnection.current) return null;
    
    try {
      await peerConnection.current.setRemoteDescription(offer);
      const answer = await peerConnection.current.createAnswer();
      await peerConnection.current.setLocalDescription(answer);
      return answer;
    } catch (error) {
      console.error('Error creating answer:', error);
      return null;
    }
  }, []);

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
    if (isScreenSharing) {
      // 화면 공유 중지 - 원래 카메라로 돌아가기
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: true
        });
        setLocalStream(stream);
        setIsScreenSharing(false);
      } catch (error) {
        console.error('Error stopping screen share:', error);
      }
    } else {
      // 화면 공유 시작
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        setLocalStream(screenStream);
        setIsScreenSharing(true);
      } catch (error) {
        console.error('Error starting screen share:', error);
      }
    }
  }, [isScreenSharing]);

  const disconnect = useCallback(() => {
    if (peerConnection.current) {
      peerConnection.current.close();
    }
    setRemoteStream(null);
  }, []);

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
    initializePeerConnection,
    onIceCandidate: onIceCandidateRef.current,
    onRemoteStream: onRemoteStreamRef.current,
    onConnectionStateChange: onConnectionStateChangeRef.current,
  };
}