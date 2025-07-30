import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  SkipForward, 
  PhoneOff 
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
}: VideoControlsProps) {
  return (
    <div className="max-w-2xl mx-auto">
      <Card className="bg-black/30 backdrop-blur-md border-white/10 p-3 sm:p-4">
        <div className="flex items-center justify-center space-x-2 sm:space-x-4">
          {/* Audio Toggle */}
          <Button
            onClick={onToggleAudio}
            size="lg"
            className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full transition-colors ${
              isAudioEnabled 
                ? 'bg-gray-600 hover:bg-gray-700' 
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {isAudioEnabled ? (
              <Mic className="text-white" size={16} />
            ) : (
              <MicOff className="text-white" size={16} />
            )}
          </Button>
          
          {/* Video Toggle */}
          <Button
            onClick={onToggleVideo}
            size="lg"
            className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full transition-colors ${
              isVideoEnabled 
                ? 'bg-gray-600 hover:bg-gray-700' 
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {isVideoEnabled ? (
              <Video className="text-white" size={16} />
            ) : (
              <VideoOff className="text-white" size={16} />
            )}
          </Button>
          
          {/* Screen Share */}
          <Button
            onClick={onToggleScreenShare}
            size="lg"
            className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full transition-colors ${
              isScreenSharing 
                ? 'bg-green-500 hover:bg-green-600' 
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
          >
            <Monitor className="text-white" size={16} />
          </Button>
          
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
          <span className="text-xs text-gray-300 w-14 text-center">다음</span>
          <span className="text-xs text-gray-300 w-14 text-center">종료</span>
        </div>
      </Card>
    </div>
  );
}
