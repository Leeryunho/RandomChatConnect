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
      <DialogContent className="sm:max-w-md bg-white border-0 p-8">
        <DialogTitle className="sr-only">안전한 채팅을 위한 안내</DialogTitle>
        <DialogDescription className="sr-only">화상 채팅 이용 시 안전 수칙과 주의사항</DialogDescription>
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="text-white text-2xl" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">안전한 채팅을 위해</h2>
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
          className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white py-3 px-6 rounded-xl font-semibold transition-all hover:shadow-lg"
        >
          동의하고 시작하기
        </Button>
      </DialogContent>
    </Dialog>
  );
}
