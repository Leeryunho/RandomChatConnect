import { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeftRight, Loader2, SkipForward, Flag } from 'lucide-react';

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

  // Set up video streams
  useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }
    if (localStream && localVideoSmallRef.current) {
      localVideoSmallRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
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
          {/* Remote User Video - Main */}
          <Card className="relative w-full h-full bg-black/30 backdrop-blur-sm border-white/10 overflow-hidden">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            
            {/* Remote User Info */}
            <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
              <span className="text-white text-sm font-medium">상대방</span>
            </div>
            
            {/* Connection Quality Indicator */}
            <div className="absolute top-4 right-4 flex items-center space-x-1">
              <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            </div>

            {/* Local User Video - Picture in Picture */}
            <div className="absolute top-4 left-4 w-24 h-32 sm:w-32 sm:h-40 md:w-40 md:h-48">
              <Card className="relative w-full h-full bg-black/40 backdrop-blur-sm border-white/20 overflow-hidden">
                <video
                  ref={localVideoSmallRef}
                  className={`w-full h-full object-cover ${isMirrored ? 'scale-x-[-1]' : ''}`}
                  autoPlay
                  muted
                  playsInline
                />
                
                {/* Mirror Toggle Button */}
                <Button
                  onClick={toggleMirror}
                  size="sm"
                  className="absolute top-1 right-1 w-6 h-6 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors p-0"
                >
                  <ArrowLeftRight className="text-white" size={12} />
                </Button>
                
                <div className="absolute bottom-1 left-1 bg-black/50 backdrop-blur-sm rounded px-1 py-0.5">
                  <span className="text-white text-xs font-medium">나</span>
                </div>
              </Card>
            </div>
          </Card>
        </div>
      </div>
      
      {/* Chat Control Buttons - Mobile Optimized */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-3 px-4">
        {/* Report User Button */}
        <Button
          onClick={onReportUser}
          size="lg"
          className="bg-orange-600 hover:bg-orange-700 text-white w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg transition-all duration-200 flex-shrink-0"
        >
          <Flag size={16} className="sm:hidden" />
          <Flag size={20} className="hidden sm:block" />
        </Button>
        
        {/* Next User Button */}
        <Button
          onClick={onNextUser}
          size="lg"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 sm:px-6 sm:py-3 rounded-full shadow-lg transition-all duration-200 flex items-center min-w-0"
        >
          <SkipForward size={16} className="mr-1 sm:mr-2 flex-shrink-0" />
          <span className="font-medium text-sm sm:text-base truncate">다음 사용자</span>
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
