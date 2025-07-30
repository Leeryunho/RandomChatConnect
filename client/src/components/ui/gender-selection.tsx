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
      
      <Card className="bg-gradient-to-br from-black/50 to-black/30 backdrop-blur-2xl border-2 border-white/20 p-6 sm:p-8 rounded-3xl shadow-2xl">
        {/* My Gender Selection */}
        <div className="mb-4 sm:mb-6">
          <h3 className="text-white text-lg sm:text-xl font-bold mb-3 text-center">내 성별</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Button
              onClick={() => setMyGender('male')}
              variant={myGender === 'male' ? 'default' : 'outline'}
              className={`h-10 px-4 rounded-lg font-medium text-sm transition-all hover:scale-105 shadow-md ${
                myGender === 'male'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                  : 'bg-gradient-to-r from-blue-500/20 to-blue-600/20 hover:from-blue-500/30 hover:to-blue-600/30 text-white backdrop-blur-lg'
              }`}
            >
              <Users className="mr-1" size={16} />
              남성
            </Button>
            <Button
              onClick={() => setMyGender('female')}
              variant={myGender === 'female' ? 'default' : 'outline'}
              className={`h-10 px-4 rounded-lg font-medium text-sm transition-all hover:scale-105 shadow-md ${
                myGender === 'female'
                  ? 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white'
                  : 'bg-gradient-to-r from-pink-500/20 to-pink-600/20 hover:from-pink-500/30 hover:to-pink-600/30 text-white backdrop-blur-lg'
              }`}
            >
              <Users className="mr-1" size={16} />
              여성
            </Button>
          </div>
        </div>
        
        {/* Target Gender Selection */}
        <div className="mb-4 sm:mb-6">
          <h3 className="text-white text-lg sm:text-xl font-bold mb-3 text-center">만나고 싶은 상대</h3>
          <div className="grid grid-cols-3 gap-2">
            <Button
              onClick={() => setTargetGender('male')}
              variant={targetGender === 'male' ? 'default' : 'outline'}
              className={`h-9 px-3 rounded-lg font-medium text-xs transition-all hover:scale-105 shadow-md ${
                targetGender === 'male'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                  : 'bg-gradient-to-r from-blue-500/20 to-blue-600/20 hover:from-blue-500/30 hover:to-blue-600/30 text-white backdrop-blur-lg'
              }`}
            >
              <Users className="mr-1" size={14} />
              남성
            </Button>
            <Button
              onClick={() => setTargetGender('female')}
              variant={targetGender === 'female' ? 'default' : 'outline'}
              className={`h-9 px-3 rounded-lg font-medium text-xs transition-all hover:scale-105 shadow-md ${
                targetGender === 'female'
                  ? 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white'
                  : 'bg-gradient-to-r from-pink-500/20 to-pink-600/20 hover:from-pink-500/30 hover:to-pink-600/30 text-white backdrop-blur-lg'
              }`}
            >
              <Users className="mr-1" size={14} />
              여성
            </Button>
            <Button
              onClick={() => setTargetGender('any')}
              variant={targetGender === 'any' ? 'default' : 'outline'}
              className={`h-9 px-3 rounded-lg font-medium text-xs transition-all hover:scale-105 shadow-md ${
                targetGender === 'any'
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white'
                  : 'bg-gradient-to-r from-purple-500/20 to-purple-600/20 hover:from-purple-500/30 hover:to-purple-600/30 text-white backdrop-blur-lg'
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
          className={`w-full h-10 px-4 rounded-lg font-semibold text-sm transition-all hover:scale-105 shadow-md ${
            isStartEnabled
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white'
              : 'bg-gradient-to-r from-gray-600/50 to-gray-700/50 text-gray-400 cursor-not-allowed backdrop-blur-lg'
          }`}
        >
          <Search className="mr-2" size={16} />
          {isStartEnabled ? '매칭 시작하기' : '성별을 선택해주세요'}
        </Button>
      </Card>
    </div>
  );
}
