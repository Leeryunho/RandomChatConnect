import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Users, Heart, Search } from 'lucide-react';

interface GenderSelectionProps {
  onStartMatching: (myGender: 'male' | 'female', targetGender: 'male' | 'female' | 'any') => void;
  onlineCount?: number;
  queueSize?: number;
}

export function GenderSelection({ onStartMatching, onlineCount = 0, queueSize = 0 }: GenderSelectionProps) {
  const [myGender, setMyGender] = useState<'male' | 'female' | null>(null);
  const [targetGender, setTargetGender] = useState<'male' | 'female' | 'any' | null>(null);

  const handleStartMatching = () => {
    if (myGender && targetGender) {
      onStartMatching(myGender, targetGender);
    }
  };

  const isStartEnabled = myGender && targetGender;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Stats Display */}
      {onlineCount > 0 && (
        <div className="mb-4 text-center">
          <div className="inline-flex items-center space-x-4 bg-black/20 backdrop-blur-sm rounded-full px-6 py-3">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-white text-sm">
                현재 온라인: <span className="font-semibold">{onlineCount}명</span>
              </span>
            </div>
            {queueSize > 0 && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-white text-sm">
                  대기 중: <span className="font-semibold">{queueSize}명</span>
                </span>
              </div>
            )}
          </div>
        </div>
      )}
      
      <Card className="bg-black/30 backdrop-blur-md border-white/10 p-4 sm:p-6">
        {/* My Gender Selection */}
        <div className="mb-4 sm:mb-6">
          <h3 className="text-white text-base sm:text-lg font-semibold mb-3">내 성별</h3>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <Button
              onClick={() => setMyGender('male')}
              variant={myGender === 'male' ? 'default' : 'outline'}
              className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all transform hover:scale-105 ${
                myGender === 'male'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white ring-4 ring-white/50'
                  : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0'
              }`}
            >
              <Users className="mr-2" size={20} />
              남성
            </Button>
            <Button
              onClick={() => setMyGender('female')}
              variant={myGender === 'female' ? 'default' : 'outline'}
              className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all transform hover:scale-105 ${
                myGender === 'female'
                  ? 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white ring-4 ring-white/50'
                  : 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white border-0'
              }`}
            >
              <Users className="mr-2" size={20} />
              여성
            </Button>
          </div>
        </div>
        
        {/* Target Gender Selection */}
        <div className="mb-4 sm:mb-6">
          <h3 className="text-white text-base sm:text-lg font-semibold mb-3">만나고 싶은 상대</h3>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <Button
              onClick={() => setTargetGender('male')}
              variant={targetGender === 'male' ? 'default' : 'outline'}
              className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all transform hover:scale-105 ${
                targetGender === 'male'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white ring-4 ring-white/50'
                  : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0'
              }`}
            >
              <Users className="mr-2" size={20} />
              남성
            </Button>
            <Button
              onClick={() => setTargetGender('female')}
              variant={targetGender === 'female' ? 'default' : 'outline'}
              className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all transform hover:scale-105 ${
                targetGender === 'female'
                  ? 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white ring-4 ring-white/50'
                  : 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white border-0'
              }`}
            >
              <Users className="mr-2" size={20} />
              여성
            </Button>
            <Button
              onClick={() => setTargetGender('any')}
              variant={targetGender === 'any' ? 'default' : 'outline'}
              className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all transform hover:scale-105 ${
                targetGender === 'any'
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white ring-4 ring-white/50'
                  : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0'
              }`}
            >
              <Heart className="mr-2" size={20} />
              상관없음
            </Button>
          </div>
        </div>
        
        {/* Start Matching Button */}
        <Button
          onClick={handleStartMatching}
          disabled={!isStartEnabled}
          className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white py-4 px-6 rounded-xl font-bold text-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          <Search className="mr-2" size={20} />
          채팅 시작하기
        </Button>
      </Card>
    </div>
  );
}
