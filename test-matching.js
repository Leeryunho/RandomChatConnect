const WebSocket = require('ws');

// 매칭 시스템 직접 테스트
function testMatching() {
  console.log('🔍 매칭 시스템 테스트 시작...');
  
  // 첫 번째 사용자 연결
  const ws1 = new WebSocket('ws://localhost:5000/ws');
  ws1.on('open', () => {
    console.log('✅ 사용자1 WebSocket 연결');
    ws1.send(JSON.stringify({
      type: 'join_queue',
      data: {
        userId: 'testuser1',
        myGender: 'male',
        targetGender: 'female'
      }
    }));
  });
  
  ws1.on('message', (data) => {
    const message = JSON.parse(data);
    console.log('📨 사용자1 메시지:', message);
  });
  
  // 2초 후 두 번째 사용자 연결
  setTimeout(() => {
    const ws2 = new WebSocket('ws://localhost:5000/ws');
    ws2.on('open', () => {
      console.log('✅ 사용자2 WebSocket 연결');
      ws2.send(JSON.stringify({
        type: 'join_queue',
        data: {
          userId: 'testuser2',
          myGender: 'female',
          targetGender: 'male'
        }
      }));
    });
    
    ws2.on('message', (data) => {
      const message = JSON.parse(data);
      console.log('📨 사용자2 메시지:', message);
      
      // 매치 발견 시 테스트 종료
      if (message.type === 'match_found') {
        console.log('🎉 매칭 성공! 테스트 완료');
        setTimeout(() => {
          ws1.close();
          ws2.close();
          process.exit(0);
        }, 1000);
      }
    });
  }, 2000);
  
  // 10초 후 타임아웃
  setTimeout(() => {
    console.log('❌ 매칭 타임아웃 - 문제 발생');
    process.exit(1);
  }, 10000);
}

testMatching();