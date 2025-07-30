import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Shield, Check } from 'lucide-react';

interface SafetyModalProps {
  onAccept: () => void;
}

export function SafetyModal({ onAccept }: SafetyModalProps) {
  const [isOpen, setIsOpen] = useState(true);

  const handleAccept = () => {
    setIsOpen(false);
    onAccept();
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-lg bg-gradient-to-br from-white via-gray-50 to-gray-100 border-2 border-gray-200 p-8 sm:p-10 rounded-3xl shadow-2xl">
        <DialogTitle className="sr-only">안전한 채팅을 위한 안내</DialogTitle>
        <DialogDescription className="sr-only">화상 채팅 이용 시 안전 수칙과 주의사항</DialogDescription>
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl border-2 border-white">
            <Shield className="text-white" size={40} />
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-3">안전한 채팅을 위해</h2>
          <p className="text-gray-600">전 연령이 이용할 수 있는 건전한 환경입니다</p>
        </div>
        
        <ul className="text-sm text-gray-700 space-y-2 mb-6">
          <li className="flex items-center">
            <Check className="text-green-500 mr-2" size={16} />
            개인정보를 공유하지 마세요
          </li>
          <li className="flex items-center">
            <Check className="text-green-500 mr-2" size={16} />
            부적절한 행동 시 즉시 신고해주세요
          </li>
          <li className="flex items-center">
            <Check className="text-green-500 mr-2" size={16} />
            서로를 존중하며 대화해주세요
          </li>
        </ul>
        
        <Button 
          onClick={handleAccept}
          className="w-full h-16 bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500 hover:from-blue-600 hover:to-pink-600 text-white py-4 px-8 rounded-2xl font-black text-xl transition-all duration-300 transform hover:scale-105 shadow-2xl border-2 border-white/30"
        >
          ✅ 동의하고 시작하기
        </Button>
      </DialogContent>
    </Dialog>
  );
}
