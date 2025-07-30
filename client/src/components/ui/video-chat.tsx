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
      {/* Matched Video Layout */}
      <div className="w-full h-full grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Remote User Video */}
        <Card className="relative bg-black/30 backdrop-blur-sm border-white/10 overflow-hidden">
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
        </Card>
        
        {/* Local User Video (Smaller) */}
        <Card className="relative bg-black/30 backdrop-blur-sm border-white/10 overflow-hidden">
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
            className="absolute top-4 right-4 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors p-0"
          >
            <ArrowLeftRight className="text-white" size={16} />
          </Button>
          
          <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
            <span className="text-white text-sm font-medium">나</span>
          </div>
        </Card>
      </div>
      
      {/* Chat Control Buttons - Fixed at bottom */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
        {/* Report User Button */}
        <Button
          onClick={onReportUser}
          size="lg"
          className="bg-orange-600 hover:bg-orange-700 text-white w-14 h-14 rounded-full shadow-lg transition-all duration-200"
        >
          <Flag size={20} />
        </Button>
        
        {/* Next User Button */}
        <Button
          onClick={onNextUser}
          size="lg"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full shadow-lg transition-all duration-200"
        >
          <SkipForward size={20} className="mr-2" />
          <span className="font-medium">다음 사용자</span>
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
