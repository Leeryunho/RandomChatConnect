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
          {/* Remote User Video - Main - Ultra Compact */}
          <Card className="relative w-full h-full bg-gradient-to-br from-black/40 to-black/60 backdrop-blur-lg border border-white/20 overflow-hidden rounded-2xl shadow-lg">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            
            {/* Remote User Info - Ultra Compact */}
            <div className="absolute bottom-2 left-2 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-lg rounded-lg px-2 py-1 border border-white/20">
              <span className="text-white text-xs font-bold">상대방</span>
            </div>
            
            {/* Connection Quality Indicator - Ultra Compact */}
            <div className="absolute top-2 right-20 flex items-center space-x-1 bg-black/60 backdrop-blur-lg rounded-lg px-2 py-1 border border-white/20">
              <div className={`w-1.5 h-1.5 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
              <div className={`w-1.5 h-1.5 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400' : 'bg-gray-400'}`}></div>
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
              <span className="text-white text-xs font-medium ml-1">
                {connectionStatus === 'connected' ? '연결됨' : '연결중'}
              </span>
            </div>

            {/* Local User Video - Ultra Small Picture in Picture */}
            <div className="absolute top-2 left-2 w-16 h-20">
              <Card className="relative w-full h-full bg-black/60 backdrop-blur-lg border border-white/30 overflow-hidden rounded-lg shadow-lg">
                <video
                  ref={localVideoSmallRef}
                  className={`w-full h-full object-cover ${isMirrored ? 'scale-x-[-1]' : ''}`}
                  autoPlay
                  muted
                  playsInline
                />
                
                {/* Mirror Toggle Button - Ultra Small */}
                <Button
                  onClick={toggleMirror}
                  size="sm"
                  className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/70 backdrop-blur-sm rounded-lg hover:bg-black/90 transition-all p-0 border border-white/20"
                >
                  <ArrowLeftRight className="text-white" size={8} />
                </Button>
                
                <div className="absolute bottom-0.5 left-0.5 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-sm rounded-sm px-1">
                  <span className="text-white text-xs font-semibold">나</span>
                </div>
              </Card>
            </div>
          </Card>
        </div>
      </div>
      
      {/* Chat Control Buttons - Ultra Compact */}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-1 px-2">
        {/* Report User Button */}
        <Button
          onClick={onReportUser}
          size="sm"
          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white w-7 h-7 rounded-lg shadow-md transition-all hover:scale-105 flex-shrink-0"
        >
          <Flag size={12} />
        </Button>
        
        {/* Next User Button */}
        <Button
          onClick={onNextUser}
          size="sm"
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-2 py-1 rounded-lg shadow-md transition-all hover:scale-105 flex items-center"
        >
          <SkipForward size={12} className="mr-0.5 flex-shrink-0" />
          <span className="font-medium text-xs whitespace-nowrap">다음</span>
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
