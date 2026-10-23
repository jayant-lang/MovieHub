import { io } from 'socket.io-client';

const SERVER_URL = 'http://localhost:3001';

async function runTests() {
  console.log('🧪 Starting CoupleFlix End-to-End Automated Verification...\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${message}`);
    }
  }

  // 1. HTTP Health Check
  try {
    const healthRes = await fetch(`${SERVER_URL}/api/health`);
    const healthJson = await healthRes.json();
    assert(healthJson.status === 'ok', 'GET /api/health returned status ok');
  } catch (err) {
    assert(false, `GET /api/health failed: ${err}`);
  }

  // 2. Connect Socket 1 (User 1 - Host)
  const socket1 = io(SERVER_URL, { transports: ['websocket'] });
  await new Promise((res) => socket1.on('connect', res));
  assert(socket1.connected, 'Socket 1 connected to server');

  // 3. Create Room
  let roomCode = '';
  let roomData = null;
  await new Promise((resolve) => {
    socket1.emit(
      'room:create',
      { userId: 'user-romeo-001', name: 'Romeo', avatar: '🌸' },
      (response) => {
        assert(response.success === true, 'Socket 1 room:create succeeded');
        assert(typeof response.roomCode === 'string' && response.roomCode.length === 6, `Room code is 6 digits: #${response.roomCode}`);
        assert(response.user.role === 'host', 'Socket 1 assigned role: host (User 1)');
        roomCode = response.roomCode;
        roomData = response.room;
        resolve(null);
      }
    );
  });

  // 4. HTTP Room Check
  try {
    const roomCheckRes = await fetch(`${SERVER_URL}/api/room/${roomCode}`);
    const roomCheckJson = await roomCheckRes.json();
    assert(roomCheckJson.exists === true && roomCheckJson.isFull === false, 'GET /api/room/:code confirms room exists and is not full');
  } catch (err) {
    assert(false, `GET /api/room/:code failed: ${err}`);
  }

  // 5. Connect Socket 2 (User 2 - Guest)
  const socket2 = io(SERVER_URL, { transports: ['websocket'] });
  await new Promise((res) => socket2.on('connect', res));
  assert(socket2.connected, 'Socket 2 connected to server');

  // Setup partner joined listener on Socket 1
  const partnerJoinedPromise = new Promise((resolve) => {
    socket1.on('room:partner-joined', (data) => {
      assert(data.participant.name === 'Juliet', 'Socket 1 received room:partner-joined for Juliet');
      assert(data.participant.role === 'guest', 'Partner has role: guest (User 2)');
      resolve(null);
    });
  });

  // Join Room with Socket 2
  await new Promise((resolve) => {
    socket2.emit(
      'room:join',
      { roomCode, userId: 'user-juliet-002', name: 'Juliet', avatar: '💖' },
      (response) => {
        assert(response.success === true, 'Socket 2 room:join succeeded');
        assert(response.user.role === 'guest', 'Socket 2 assigned role: guest');
        resolve(null);
      }
    );
  });

  await partnerJoinedPromise;

  // 6. Test Slot Capacity: Attempt to connect 3rd User (Socket 3)
  const socket3 = io(SERVER_URL, { transports: ['websocket'] });
  await new Promise((res) => socket3.on('connect', res));

  await new Promise((resolve) => {
    socket3.emit(
      'room:join',
      { roomCode, userId: 'user-third-003', name: 'Third Wheel', avatar: '🧸' },
      (response) => {
        assert(response.success === false, 'Socket 3 denied entry because room is full');
        assert(response.error === 'This room already has two people ❤️', `Correct romantic error message received: "${response.error}"`);
        resolve(null);
      }
    );
  });
  socket3.disconnect();

  // 7. Test Non-existent Room
  await new Promise((resolve) => {
    const socketDummy = io(SERVER_URL, { transports: ['websocket'] });
    socketDummy.emit(
      'room:join',
      { roomCode: '000000', userId: 'user-lost', name: 'Lost Lover', avatar: '✨' },
      (response) => {
        assert(response.success === false, 'Non-existent room join rejected');
        assert(response.error === "Hmm... we couldn't find that room 💔", `Correct room-not-found error message: "${response.error}"`);
        socketDummy.disconnect();
        resolve(null);
      }
    );
  });

  // 8. Test Real-time Customization Sync
  const itemSyncPromise = new Promise((resolve) => {
    socket2.on('customization:item-added', (item) => {
      assert(item.id === 'test-photo-1', 'Socket 2 received customization:item-added in real-time');
      assert(item.type === 'photo', 'Item type is photo');
      assert(item.frameStyle === 'polaroid', 'Frame style is polaroid');
      resolve(null);
    });
  });

  socket1.emit('customization:add-item', {
    roomCode,
    item: {
      id: 'test-photo-1',
      type: 'photo',
      source: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e',
      frameStyle: 'polaroid',
      x: 35,
      y: 45,
      width: 140,
      height: 160,
      rotation: -5,
      zIndex: 10,
      owner: 'user1',
      targetSide: 'shared'
    }
  });

  await itemSyncPromise;

  // 9. Test Real-time Movie Source Change & Playback Sync
  const movieSourcePromise = new Promise((resolve) => {
    socket2.on('movie:state', (state) => {
      assert(state.videoId === '0pdqf4P9MB8', 'Socket 2 received movie:state update for La La Land');
      assert(state.source === 'youtube', 'Movie source is youtube');
      resolve(null);
    });
  });

  socket1.emit('movie:change-source', {
    roomCode,
    source: 'youtube',
    videoId: '0pdqf4P9MB8',
    title: 'La La Land Trailer'
  });

  await movieSourcePromise;

  // 10. Test Playback Sync (Play / Pause / Timestamp)
  const playbackSyncPromise = new Promise((resolve) => {
    socket2.on('movie:playback-updated', (state) => {
      assert(state.playbackState === 'playing', 'Socket 2 received synchronized playbackState: playing');
      assert(state.currentTime === 42, 'Synchronized timestamp matches: 42s');
      assert(typeof state.sentAt === 'number', 'Server timestamp sentAt attached for clock drift correction');
      resolve(null);
    });
  });

  socket1.emit('movie:playback', {
    roomCode,
    playbackState: 'playing',
    currentTime: 42,
    playbackRate: 1.0
  });

  await playbackSyncPromise;

  // 11. Test WebRTC Signaling Exchange
  const webrtcOfferPromise = new Promise((resolve) => {
    socket2.on('webrtc:offer', (data) => {
      assert(data.offer.sdp === 'mock-offer-sdp', 'Socket 2 received WebRTC offer from partner');
      resolve(null);
    });
  });

  socket1.emit('webrtc:offer', {
    roomCode,
    offer: { type: 'offer', sdp: 'mock-offer-sdp' }
  });

  await webrtcOfferPromise;

  const webrtcAnswerPromise = new Promise((resolve) => {
    socket1.on('webrtc:answer', (data) => {
      assert(data.answer.sdp === 'mock-answer-sdp', 'Socket 1 received WebRTC answer from partner');
      resolve(null);
    });
  });

  socket2.emit('webrtc:answer', {
    roomCode,
    answer: { type: 'answer', sdp: 'mock-answer-sdp' }
  });

  await webrtcAnswerPromise;

  // Clean up
  socket1.disconnect();
  socket2.disconnect();

  console.log(`\n========================================`);
  console.log(`🎉 Automated Tests Complete: ${passed}/${total} PASSED!`);
  console.log(`========================================\n`);

  process.exit(passed === total ? 0 : 1);
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
