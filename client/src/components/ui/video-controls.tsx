import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  SkipForward, 
  PhoneOff,
  MessageCircle
} from 'lucide-react';

interface VideoControlsProps {
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onNextUser: () => void;
  onEndCall: () => void;
  onOpenChat?: () => void;
}

export function VideoControls({
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onNextUser,
  onEndCall,
  onOpenChat,
}: VideoControlsProps) {
  return (
    <div className="max-w-lg mx-auto">
      <Card className="bg-black/30 backdrop-blur-md border-white/10 p-2">
        <div className="flex items-center justify-center space-x-1">
          {/* Audio Toggle */}
          <Button
            onClick={onToggleAudio}
            size="sm"
            className={`w-7 h-7 rounded-lg transition-all hover:scale-105 shadow-md ${
              isAudioEnabled 
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800' 
                : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
            }`}
          >
            {isAudioEnabled ? (
              <Mic className="text-white" size={12} />
            ) : (
              <MicOff className="text-white" size={12} />
            )}
          </Button>
          
          {/* Video Toggle */}
          <Button
            onClick={onToggleVideo}
            size="sm"
            className={`w-7 h-7 rounded-lg transition-all hover:scale-105 shadow-md ${
              isVideoEnabled 
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800' 
                : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
            }`}
          >
            {isVideoEnabled ? (
              <Video className="text-white" size={12} />
            ) : (
              <VideoOff className="text-white" size={12} />
            )}
          </Button>
          
          {/* Screen Share */}
          <Button
            onClick={onToggleScreenShare}
            size="sm"
            className={`w-7 h-7 rounded-lg transition-all hover:scale-105 shadow-md ${
              isScreenSharing 
                ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700' 
                : 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800'
            }`}
          >
            <Monitor className="text-white" size={12} />
          </Button>

          {/* Chat Button */}
          {onOpenChat && (
            <Button
              onClick={onOpenChat}
              size="sm"
              className="w-7 h-7 rounded-lg transition-all hover:scale-105 shadow-md bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            >
              <MessageCircle className="text-white" size={12} />
            </Button>
          )}
          
          {/* Next User */}
          <Button
            onClick={onNextUser}
            size="lg"
            className="w-14 h-14 bg-primary hover:bg-primary/90 rounded-full transition-colors"
          >
            <SkipForward className="text-white" size={20} />
          </Button>
          
          {/* End Call */}
          <Button
            onClick={onEndCall}
            size="lg"
            className="w-14 h-14 bg-red-500 hover:bg-red-600 rounded-full transition-colors"
          >
            <PhoneOff className="text-white" size={20} />
          </Button>
        </div>
        
        {/* Control Labels */}
        <div className="flex items-center justify-center space-x-4 mt-3">
          <span className="text-xs text-gray-300 w-14 text-center">음소거</span>
          <span className="text-xs text-gray-300 w-14 text-center">화면</span>
          <span className="text-xs text-gray-300 w-14 text-center">공유</span>
          {onOpenChat && <span className="text-xs text-gray-300 w-14 text-center">채팅</span>}
          <span className="text-xs text-gray-300 w-14 text-center">다음</span>
          <span className="text-xs text-gray-300 w-14 text-center">종료</span>
        </div>
      </Card>
    </div>
  );
}
