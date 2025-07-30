import { useState, useCallback, useEffect } from 'react';
import { useWebSocket } from '@/hooks/use-websocket-singleton';
import { useWebRTC } from '@/hooks/use-webrtc';
import { SafetyModal } from '@/components/ui/safety-modal';
import { GenderSelection } from '@/components/ui/gender-selection';
import { VideoChat } from '@/components/ui/video-chat';
import { VideoControls } from '@/components/ui/video-controls';
import { Video, Wifi } from 'lucide-react';
import { nanoid } from 'nanoid';

type AppState = 'safety' | 'gender-selection' | 'matching' | 'chatting';
type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('safety');
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [currentPeerId, setCurrentPeerId] = useState<string | null>(null);
  const [userId] = useState(() => nanoid());
  const [isInitiator, setIsInitiator] = useState(false);

  const webrtc = useWebRTC();

  const [webSocketSendMessage, setWebSocketSendMessage] = useState<((message: any) => void) | null>(null);

  const handleWebSocketMessage = useCallback(async (data: any) => {
    console.log('WebSocket message received:', data);

    switch (data.type) {
      case 'connection_established':
        console.log('WebSocket connection established:', data.data);
        break;

      case 'queue_joined':
        console.log('Joined queue, position:', data.data.position);
        break;

      case 'match_found':
        console.log('Match found:', data.data);
        setCurrentPeerId(data.data.peerId);
        setIsInitiator(data.data.isInitiator);
        setAppState('chatting');
        setConnectionStatus('connecting');
        
        if (data.data.isInitiator) {
          // Small delay to ensure WebRTC is ready
          setTimeout(async () => {
            const offer = await webrtc.createOffer();
            if (offer && webSocketSendMessage) {
              webSocketSendMessage({
                type: 'webrtc_offer',
                data: { offer, targetUserId: data.data.peerId }
              });
            }
          }, 500);
        }
        break;

      case 'webrtc_offer':
        console.log('Received WebRTC offer');
        const answer = await webrtc.createAnswer(data.data.offer);
        if (answer) {
          sendMessage({
            type: 'webrtc_answer',
            data: { answer, targetUserId: data.data.fromUserId }
          });
        }
        break;

      case 'webrtc_answer':
        console.log('Received WebRTC answer');
        await webrtc.setRemoteDescription(data.data.answer);
        setConnectionStatus('connected');
        break;

      case 'webrtc_ice_candidate':
        console.log('Received ICE candidate');
        await webrtc.addIceCandidate(data.data.candidate);
        break;

      case 'peer_disconnected':
        console.log('Peer disconnected');
        handlePeerDisconnect();
        break;

      case 'online_count_update':
        console.log('Online count updated:', data.data);
        break;

      case 'error':
        console.error('WebSocket error:', data.data.message);
        break;

      default:
        console.log('Unhandled message type:', data.type);
        break;
    }
  }, [webrtc, webSocketSendMessage]);

  const { isConnected, sendMessage, onlineCount, queueSize } = useWebSocket(handleWebSocketMessage);

  // Store sendMessage reference
  useEffect(() => {
    setWebSocketSendMessage(() => sendMessage);
  }, [sendMessage]);

  // Set up WebRTC event handlers
  useEffect(() => {
    webrtc.onIceCandidate = (candidate) => {
      if (currentPeerId && sendMessage) {
        sendMessage({
          type: 'webrtc_ice_candidate',
          data: { candidate, targetUserId: currentPeerId }
        });
      }
    };

    webrtc.onRemoteStream = (stream) => {
      console.log('Remote stream received');
      setConnectionStatus('connected');
    };
  }, [webrtc, currentPeerId, sendMessage]);

  const handleSafetyAccept = useCallback(() => {
    setAppState('gender-selection');
  }, []);

  const handleStartMatching = useCallback((myGender: 'male' | 'female', targetGender: 'male' | 'female' | 'any') => {
    setAppState('matching');
    sendMessage({
      type: 'join_queue',
      data: { myGender, targetGender, userId }
    });
  }, [sendMessage, userId]);

  const handleCancelMatching = useCallback(() => {
    setAppState('gender-selection');
    sendMessage({
      type: 'leave_queue',
      data: { userId }
    });
  }, [sendMessage, userId]);

  const handleNextUser = useCallback(() => {
    if (currentPeerId) {
      sendMessage({
        type: 'disconnect_peer',
        data: { targetUserId: currentPeerId }
      });
    }
    handlePeerDisconnect();
    setAppState('matching');
    // Auto-restart matching with previous preferences
    // You might want to store previous preferences in state
  }, [currentPeerId, sendMessage]);

  const handleEndCall = useCallback(() => {
    if (currentPeerId) {
      sendMessage({
        type: 'disconnect_peer',
        data: { targetUserId: currentPeerId }
      });
    }
    handlePeerDisconnect();
    setAppState('gender-selection');
  }, [currentPeerId, sendMessage]);

  const handleReportUser = useCallback(() => {
    if (currentPeerId) {
      // Send report message to server
      sendMessage({
        type: 'report_user',
        data: { 
          reportedUserId: currentPeerId,
          reporterUserId: userId 
        }
      });
      
      // Show confirmation
      alert('사용자를 신고했습니다. 검토 후 적절한 조치를 취하겠습니다.');
      
      // Disconnect and move to next user
      handleNextUser();
    }
  }, [currentPeerId, sendMessage, userId, handleNextUser]);

  const handlePeerDisconnect = useCallback(() => {
    webrtc.disconnect();
    setCurrentPeerId(null);
    setConnectionStatus('disconnected');
    setIsInitiator(false);
  }, [webrtc]);

  return (
    <div className="relative w-full h-screen flex flex-col bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 overflow-hidden">
      {/* Safety Modal */}
      {appState === 'safety' && (
        <SafetyModal onAccept={handleSafetyAccept} />
      )}

      {/* Header - Modern Design */}
      <header className="relative z-20 p-4 sm:p-6 flex justify-between items-center bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl border-2 border-white/20">
            <Video className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-white text-xl sm:text-2xl font-black tracking-tight">RandomChat</h1>
            <p className="text-gray-300 text-xs sm:text-sm">실시간 화상 채팅</p>
          </div>
        </div>
        
        {/* Connection Status - Modern Design */}
        <div className="flex items-center space-x-3">
          {/* Online Users Count */}
          {isConnected && onlineCount > 0 && (
            <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 backdrop-blur-xl rounded-2xl px-4 py-2 border border-white/20">
              <span className="text-white text-sm font-bold">
                🟢 {onlineCount}명 온라인
              </span>
            </div>
          )}
          
          {/* Connection Status */}
          <div className="flex items-center space-x-2 bg-gradient-to-r from-black/40 to-black/20 backdrop-blur-xl rounded-2xl px-4 py-2 border border-white/20">
            <div className={`w-3 h-3 rounded-full ${
              isConnected ? 'bg-green-400 animate-pulse shadow-lg shadow-green-400/50' : 'bg-red-400 shadow-lg shadow-red-400/50'
            }`} />
            <span className="text-white text-sm font-bold">
              {isConnected ? '연결됨' : '연결 중...'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Video Area */}
      <VideoChat
        localStream={webrtc.localStream}
        remoteStream={webrtc.remoteStream}
        isMatching={appState === 'matching'}
        isMatched={appState === 'chatting'}
        connectionStatus={connectionStatus}
        onCancelMatching={handleCancelMatching}
        onNextUser={handleNextUser}
        onReportUser={handleReportUser}
      />

      {/* Bottom Control Panel */}
      <footer className="relative z-20 p-3 sm:p-6">
        {appState === 'gender-selection' && (
          <GenderSelection 
            onStartMatching={handleStartMatching}
            onlineCount={onlineCount}
            queueSize={queueSize}
          />
        )}
        
        {appState === 'chatting' && (
          <VideoControls
            isAudioEnabled={webrtc.isLocalAudioEnabled}
            isVideoEnabled={webrtc.isLocalVideoEnabled}
            isScreenSharing={webrtc.isScreenSharing}
            onToggleAudio={webrtc.toggleAudio}
            onToggleVideo={webrtc.toggleVideo}
            onToggleScreenShare={webrtc.toggleScreenShare}
            onNextUser={handleNextUser}
            onEndCall={handleEndCall}
          />
        )}
      </footer>
    </div>
  );
}
