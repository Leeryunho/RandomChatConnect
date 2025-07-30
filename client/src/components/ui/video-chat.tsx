import { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeftRight, Loader2, SkipForward, Flag, VideoOff } from 'lucide-react';

interface VideoChatProps {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMatching: boolean;
  isMatched: boolean;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
  onCancelMatching: () => void;
  onNextUser: () => void;
  onReportUser: () => void;
}

export function VideoChat({
  localStream,
  remoteStream,
  isMatching,
  isMatched,
  connectionStatus,
  onCancelMatching,
  onNextUser,
  onReportUser,
}: VideoChatProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localVideoSmallRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [isMirrored, setIsMirrored] = useState(true);

  // Enhanced video stream setup with retry mechanism
  useEffect(() => {
    console.log('Local stream changed:', localStream);
    
    const setupVideoStream = async () => {
      if (localStream) {
        // Setup main video ref
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStream;
          console.log('Local video ref set with stream');
          
          try {
            await localVideoRef.current.play();
            console.log('Local video playing successfully');
          } catch (e) {
            console.log('Auto-play failed for local video:', e);
          }
        }
        
        // Setup small video ref for matched state
        if (localVideoSmallRef.current) {
          localVideoSmallRef.current.srcObject = localStream;
          console.log('Local video small ref set with stream');
          
          try {
            await localVideoSmallRef.current.play();
            console.log('Local video small playing successfully');
          } catch (e) {
            console.log('Auto-play failed for local video small:', e);
          }
        }
        
        // Additional retry mechanism
        setTimeout(() => {
          if (localVideoRef.current && localVideoRef.current.paused) {
            localVideoRef.current.play().catch(e => console.log('Retry: Auto-play failed for local video:', e));
          }
          if (localVideoSmallRef.current && localVideoSmallRef.current.paused) {
            localVideoSmallRef.current.play().catch(e => console.log('Retry: Auto-play failed for local video small:', e));
          }
        }, 500);
      }
    };
    
    setupVideoStream();
  }, [localStream, isMatched]);

  useEffect(() => {
    const setupRemoteStream = async () => {
      if (remoteStream && remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
        console.log('Remote video ref set with stream');
        
        try {
          await remoteVideoRef.current.play();
          console.log('Remote video playing successfully');
        } catch (e) {
          console.log('Auto-play failed for remote video:', e);
        }
      }
    };
    
    setupRemoteStream();
  }, [remoteStream]);

  const toggleMirror = () => {
    setIsMirrored(!isMirrored);
  };

  if (!isMatched) {
    return (
      <div className="flex-1 relative flex items-center justify-center p-4">
        {/* Self Video Preview */}
        <div className="relative w-full max-w-2xl aspect-video bg-black/30 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10">
          <video
            ref={localVideoRef}
            className={`w-full h-full object-cover ${isMirrored ? 'scale-x-[-1]' : ''}`}
            autoPlay
            muted
            playsInline
          />
          
          {/* Mirror Toggle Button */}
          <Button
            onClick={toggleMirror}
            size="sm"
            className="absolute top-4 right-4 w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors p-0"
          >
            <ArrowLeftRight className="text-white" size={20} />
          </Button>
          
          {/* Preview Label */}
          <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
            <span className="text-white text-sm font-medium">내 화면 미리보기</span>
          </div>
        </div>

        {/* Loading/Matching Overlay */}
        {isMatching && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center">
            <Loader2 className="animate-spin w-16 h-16 text-primary mb-4" />
            <h3 className="text-white text-xl font-semibold mb-2">매칭 중...</h3>
            <p className="text-gray-300 text-sm mb-2">새로운 사용자를 찾고 있습니다</p>
            <p className="text-gray-400 text-xs mb-6">잠시만 기다려주세요...</p>
            
            <Button
              onClick={onCancelMatching}
              variant="destructive"
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              매칭 취소
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 relative flex items-center justify-center p-4">
      {/* Matched Video Layout - Mobile Optimized */}
      <div className="w-full h-full flex flex-col">
        {/* Main Video Area */}
        <div className="flex-1 relative">
          {/* Remote User Video - Main - Ultra Compact */}
          <Card className="relative w-full h-full bg-gradient-to-br from-black/40 to-black/60 backdrop-blur-lg border border-white/20 overflow-hidden rounded-2xl shadow-lg">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            
            {/* Remote User Info - Micro */}
            <div className="absolute bottom-1 left-1 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-lg rounded-sm px-1 py-0.5 border border-white/20">
              <span className="text-white text-xs font-bold">상대방</span>
            </div>
            
            {/* Connection Quality Indicator - Micro */}
            <div className="absolute top-1 right-14 flex items-center space-x-0.5 bg-black/60 backdrop-blur-lg rounded-sm px-1 py-0.5 border border-white/20">
              <div className={`w-1 h-1 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
              <div className={`w-1 h-1 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400' : 'bg-gray-400'}`}></div>
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              <span className="text-white text-xs font-medium ml-0.5">
                {connectionStatus === 'connected' ? '연결' : '연결중'}
              </span>
            </div>

            {/* Local User Video - Small Picture in Picture with fallback */}
            <div className="absolute top-1 left-1 w-12 h-16">
              <Card className="relative w-full h-full bg-black/60 backdrop-blur-lg border border-white/30 overflow-hidden rounded-sm shadow-md">
                <video
                  ref={localVideoSmallRef}
                  className={`w-full h-full object-cover ${isMirrored ? 'scale-x-[-1]' : ''}`}
                  autoPlay
                  muted
                  playsInline
                />
                
                {/* Fallback when no local stream */}
                {!localStream && (
                  <div className="absolute inset-0 bg-gray-800 rounded-sm flex items-center justify-center">
                    <VideoOff className="text-gray-400" size={8} />
                  </div>
                )}
                
                {/* Mirror Toggle Button - Micro */}
                <Button
                  onClick={toggleMirror}
                  size="sm"
                  className="absolute top-0 right-0 w-3 h-3 bg-black/70 backdrop-blur-sm rounded-sm hover:bg-black/90 transition-all p-0 border border-white/20"
                >
                  <ArrowLeftRight className="text-white" size={6} />
                </Button>
                
                <div className="absolute bottom-0 left-0 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-sm rounded-sm px-0.5">
                  <span className="text-white text-xs font-semibold">나</span>
                </div>
              </Card>
            </div>
          </Card>
        </div>
      </div>
      
      {/* Chat Control Buttons - Enhanced Visibility */}
      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-2 px-3">
        {/* Report User Button - More Visible */}
        <Button
          onClick={onReportUser}
          size="sm"
          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white w-10 h-10 rounded-xl shadow-lg transition-all hover:scale-110 flex-shrink-0 border-2 border-white/20"
        >
          <Flag size={16} />
        </Button>
        
        {/* Next User Button - More Visible */}
        <Button
          onClick={onNextUser}
          size="sm"
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl shadow-lg transition-all hover:scale-110 flex items-center border-2 border-white/20"
        >
          <SkipForward size={16} className="mr-1 flex-shrink-0" />
          <span className="font-bold text-sm whitespace-nowrap">다음</span>
        </Button>
      </div>
      
      {/* Connection Status Overlay */}
      {connectionStatus === 'connecting' && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="animate-spin w-12 h-12 text-primary mx-auto mb-4" />
            <p className="text-white text-lg font-medium">연결 중...</p>
          </div>
        </div>
      )}
      
      {connectionStatus === 'disconnected' && remoteStream && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <p className="text-white text-lg font-medium mb-4">연결이 끊어졌습니다</p>
            <Button onClick={onCancelMatching} variant="secondary">
              새로운 매칭 시작
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
