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
          <Card className="relative w-full h-full bg-gradient-to-br from-black/40 to-black/60 backdrop-blur-lg border-2 border-white/20 overflow-hidden rounded-3xl shadow-2xl">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            
            {/* Remote User Info */}
            <div className="absolute bottom-6 left-6 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-lg rounded-2xl px-6 py-3 border border-white/20">
              <span className="text-white text-lg font-bold">상대방</span>
            </div>
            
            {/* Connection Quality Indicator */}
            <div className="absolute top-6 right-6 flex items-center space-x-2 bg-black/60 backdrop-blur-lg rounded-2xl px-4 py-2 border border-white/20">
              <div className={`w-3 h-3 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
              <div className={`w-3 h-3 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400' : 'bg-gray-400'}`}></div>
              <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
              <span className="text-white text-sm font-medium ml-2">
                {connectionStatus === 'connected' ? '연결됨' : '연결 중...'}
              </span>
            </div>

            {/* Local User Video - Picture in Picture */}
            <div className="absolute top-6 left-6 w-32 h-40 sm:w-40 sm:h-52 md:w-48 md:h-64">
              <Card className="relative w-full h-full bg-black/60 backdrop-blur-lg border-2 border-white/30 overflow-hidden rounded-2xl shadow-2xl">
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
                  className="absolute top-2 right-2 w-8 h-8 bg-black/70 backdrop-blur-sm rounded-xl hover:bg-black/90 transition-all duration-200 p-0 border border-white/20"
                >
                  <ArrowLeftRight className="text-white" size={14} />
                </Button>
                
                <div className="absolute bottom-2 left-2 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-sm rounded-xl px-3 py-1">
                  <span className="text-white text-sm font-semibold">나</span>
                </div>
              </Card>
            </div>
          </Card>
        </div>
      </div>
      
      {/* Chat Control Buttons - Responsive Design */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-3 px-4">
        {/* Report User Button */}
        <Button
          onClick={onReportUser}
          size="lg"
          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white w-12 h-12 sm:w-14 sm:h-14 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 flex-shrink-0 border border-white/20"
        >
          <Flag size={18} className="sm:hidden" />
          <Flag size={20} className="hidden sm:block" />
        </Button>
        
        {/* Next User Button */}
        <Button
          onClick={onNextUser}
          size="lg"
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-3 sm:px-6 sm:py-3 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center border border-white/20"
        >
          <SkipForward size={18} className="mr-2 flex-shrink-0 sm:hidden" />
          <SkipForward size={20} className="mr-2 flex-shrink-0 hidden sm:block" />
          <span className="font-semibold text-sm sm:text-base whitespace-nowrap">다음 사용자</span>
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
