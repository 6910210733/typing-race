const { getRoomWithPlayersByCode, updateRoomStatus } = require('../models/roomModel');
const { getRandomText } = require('../models/textModel');
const { createRace, completeRaceWithResults } = require('../models/raceModel');
const { segmentGraphemes } = require('../utils/grapheme');
const { getActiveRace, setActiveRace, clearActiveRace } = require('./roomManager');

const TICK_INTERVAL_MS = 100; // 10 Hz authoritative network broadcast
const MAX_RACE_DURATION_MS = 180000; // 3 minutes safety cap

async function finalizeMultiplayerRace(io, roomCode) {
  const code = roomCode.toUpperCase();
  const race = getActiveRace(code);
  if (!race || race.finalizing) return;
  race.finalizing = true;

  if (race.tickInterval) clearInterval(race.tickInterval);
  if (race.timeoutTimer) clearTimeout(race.timeoutTimer);

  const now = Date.now();
  const racerList = Array.from(race.racers.values());

  // Sort: finished racers by finishPosition/finishTimeMs first, then unfinished by progress DESC
  racerList.sort((a, b) => {
    if (a.finished && b.finished) return a.finishPosition - b.finishPosition;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });

  const formattedResults = racerList.map((r, idx) => {
    const position = idx + 1;
    r.finishPosition = position;
    const elapsedMs = r.finished
      ? r.finishTimeMs
      : Math.max(1000, now - race.startTime);

    return {
      guestId: r.guestId,
      carId: r.carId,
      carColor: r.carColor,
      finishPosition: position,
      averageWpm: r.wpm,
      maxWpm: Math.max(r.maxWpm, r.wpm),
      cpm: r.cpm,
      accuracy: r.accuracy,
      correctChars: r.currentIndex,
      totalKeystrokes: Math.max(r.currentIndex, r.totalAttempts),
      finishTimeMs: elapsedMs
    };
  });

  try {
    const saved = await completeRaceWithResults(race.raceId, formattedResults);
    await updateRoomStatus(race.roomId, 'FINISHED');
    const updatedRoom = await getRoomWithPlayersByCode(code);

    io.to(code).emit('race_finished', {
      raceId: race.raceId,
      roomCode: code,
      results: saved?.results || [],
      room: updatedRoom
    });
  } catch (err) {
    console.error('[Finalize Multiplayer Race Error]', err);
  } finally {
    clearActiveRace(code);
  }
}

function registerRaceHandlers(io, socket) {
  const guest = socket.guest;

  // Per-socket typing input rate limiter (max 45 inputs/sec)
  let inputWindowStart = Date.now();
  let inputCount = 0;

  // Host initiates race start
  socket.on('start_race', async (payload, callback) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const room = await getRoomWithPlayersByCode(code);
      if (!room) {
        socket.emit('error_message', { message: 'Room not found' });
        return;
      }

      if (room.host_guest_id !== guest.guest_id) {
        socket.emit('error_message', { message: 'Only the host can start the race' });
        return;
      }

      if (room.room_status !== 'WAITING') {
        socket.emit('error_message', { message: 'Race has already started' });
        return;
      }

      if (room.players.length < 2) {
        socket.emit('error_message', { message: 'At least 2 players are required to start' });
        return;
      }

      const unready = room.players.filter((p) => p.guest_id !== room.host_guest_id && !p.is_ready);
      if (unready.length > 0) {
        socket.emit('error_message', { message: 'All players must be Ready before starting' });
        return;
      }

      // Resolve race text
      let raceText = '';
      let typingTextId = null;

      if (room.text_source === 'custom' && room.custom_text && room.custom_text.trim().length >= 20) {
        raceText = room.custom_text.trim();
      } else {
        const textRow = await getRandomText({
          language: room.language,
          difficulty: room.difficulty,
          raceDistance: room.race_distance
        });
        if (!textRow) {
          socket.emit('error_message', { message: 'No typing text available for these settings' });
          return;
        }
        raceText = textRow.content;
        typingTextId = textRow.typing_text_id;
      }

      const graphemes = segmentGraphemes(raceText);
      const raceId = await createRace({
        roomId: room.room_id,
        typingTextId,
        raceText,
        language: room.language,
        difficulty: room.difficulty,
        raceDistance: room.race_distance,
        raceMode: 'multiplayer',
        raceStatus: 'COUNTDOWN'
      });

      await updateRoomStatus(room.room_id, 'COUNTDOWN');

      const racers = new Map();
      room.players.forEach((p, idx) => {
        racers.set(p.guest_id, {
          guestId: p.guest_id,
          nickname: p.nickname,
          carId: p.car_id,
          carSlug: p.car_slug,
          carName: p.car_name,
          carColor: p.car_color,
          laneNumber: p.lane_number || idx + 1,
          currentIndex: 0,
          totalGraphemes: graphemes.length,
          correctAttempts: 0,
          totalAttempts: 0,
          progress: 0,
          wpm: 0,
          maxWpm: 0,
          cpm: 0,
          accuracy: 100,
          speed: 0,
          lastInputAt: 0,
          finished: false,
          finishTimeMs: null,
          finishPosition: null,
          disconnected: false
        });
      });

      const countdownDurationMs = 3400;
      const startTime = Date.now() + countdownDurationMs;

      const raceState = {
        raceId,
        roomId: room.room_id,
        roomCode: code,
        language: room.language,
        difficulty: room.difficulty,
        raceDistance: room.race_distance,
        text: raceText,
        graphemes,
        status: 'COUNTDOWN',
        startTime,
        racers,
        nextPosition: 1,
        finalizing: false,
        tickInterval: null,
        timeoutTimer: null
      };

      setActiveRace(code, raceState);

      const initialRacers = Array.from(racers.values());

      // Emit countdown events synchronized with server clock
      io.to(code).emit('countdown', {
        raceId,
        roomCode: code,
        count: 3,
        startTime,
        serverNow: Date.now(),
        language: room.language,
        text: raceText,
        graphemes,
        racers: initialRacers
      });

      setTimeout(() => {
        if (getActiveRace(code)) {
          io.to(code).emit('countdown', { count: 2, startTime, serverNow: Date.now() });
        }
      }, 1000);

      setTimeout(() => {
        if (getActiveRace(code)) {
          io.to(code).emit('countdown', { count: 1, startTime, serverNow: Date.now() });
        }
      }, 2000);

      setTimeout(async () => {
        const active = getActiveRace(code);
        if (!active) return;

        active.status = 'RACING';
        active.startTime = Date.now();
        await updateRoomStatus(room.room_id, 'RACING');

        io.to(code).emit('race_started', {
          raceId,
          roomCode: code,
          startTime: active.startTime,
          text: raceText,
          graphemes,
          language: room.language,
          racers: Array.from(active.racers.values())
        });

        // Start 10Hz authoritative telemetry loop
        active.tickInterval = setInterval(() => {
          const currentRace = getActiveRace(code);
          if (!currentRace || currentRace.status !== 'RACING') return;

          const now = Date.now();
          const elapsedMin = Math.max(0.01, (now - currentRace.startTime) / 60000);

          for (const r of currentRace.racers.values()) {
            if (!r.finished) {
              // Gradually decay speed if player pauses typing
              const idleMs = now - (r.lastInputAt || currentRace.startTime);
              if (idleMs > 900) {
                r.speed = Math.max(0, r.speed * 0.86);
              }
              r.cpm = Number((r.currentIndex / elapsedMin).toFixed(1));
              r.wpm = Number(((r.currentIndex / 5) / elapsedMin).toFixed(1));
            }
          }

          io.to(code).emit('race_state', {
            raceId: currentRace.raceId,
            serverTime: now,
            racers: Array.from(currentRace.racers.values()).map((r) => ({
              guestId: r.guestId,
              nickname: r.nickname,
              laneNumber: r.laneNumber,
              carSlug: r.carSlug,
              carColor: r.carColor,
              currentIndex: r.currentIndex,
              progress: r.progress,
              wpm: r.wpm,
              cpm: r.cpm,
              accuracy: r.accuracy,
              speed: r.speed,
              finished: r.finished,
              finishPosition: r.finishPosition,
              disconnected: r.disconnected
            }))
          });
        }, TICK_INTERVAL_MS);

        // Safety race timeout
        active.timeoutTimer = setTimeout(() => {
          finalizeMultiplayerRace(io, code);
        }, MAX_RACE_DURATION_MS);
      }, countdownDurationMs);

      if (typeof callback === 'function') callback({ ok: true, raceId });
    } catch (err) {
      console.error('[Socket start_race]', err);
      socket.emit('error_message', { message: 'Failed to start race' });
    }
  });

  // Authoritative Typing Input Validation
  socket.on('typing_input', (payload) => {
    const now = Date.now();
    if (now - inputWindowStart > 1000) {
      inputWindowStart = now;
      inputCount = 0;
    }
    inputCount++;
    if (inputCount > 45) return; // Drop excessive burst spam

    const code = String(payload?.roomCode || '').trim().toUpperCase();
    const race = getActiveRace(code);
    if (!race || race.status !== 'RACING') return;

    const racer = race.racers.get(guest.guest_id);
    if (!racer || racer.finished) return;

    const action = payload?.action === 'backspace' ? 'backspace' : 'char';

    if (action === 'backspace') {
      // Backspace does not advance progress or count as a successful keystroke
      return;
    }

    const typedGrapheme = typeof payload?.grapheme === 'string' ? payload.grapheme.normalize('NFC') : '';
    if (!typedGrapheme) return;

    const expectedGrapheme = race.graphemes[racer.currentIndex];
    if (expectedGrapheme === undefined) return;

    racer.totalAttempts += 1;
    racer.lastInputAt = now;

    if (typedGrapheme === expectedGrapheme) {
      racer.correctAttempts += 1;
      racer.currentIndex += 1;
      racer.progress = Number((racer.currentIndex / racer.totalGraphemes).toFixed(4));

      const elapsedMin = Math.max(0.015, (now - race.startTime) / 60000);
      racer.cpm = Number((racer.currentIndex / elapsedMin).toFixed(1));
      racer.wpm = Number(((racer.currentIndex / 5) / elapsedMin).toFixed(1));
      if (racer.wpm > racer.maxWpm) {
        racer.maxWpm = racer.wpm;
      }

      // Smooth drag strip speed formula (clamped)
      racer.speed = Math.min(180, 20 + racer.wpm * 1.15);
    } else {
      // Incorrect character slows down acceleration slightly and does not advance
      racer.speed = Math.max(0, racer.speed * 0.85);
    }

    racer.accuracy = Number(
      ((racer.correctAttempts / Math.max(1, racer.totalAttempts)) * 100).toFixed(1)
    );

    io.to(code).emit('player_progress', {
      guestId: racer.guestId,
      currentIndex: racer.currentIndex,
      progress: racer.progress,
      wpm: racer.wpm,
      cpm: racer.cpm,
      accuracy: racer.accuracy,
      speed: racer.speed
    });

    // Check if player crossed the finish line
    if (racer.currentIndex >= racer.totalGraphemes && !racer.finished) {
      racer.finished = true;
      racer.progress = 1;
      racer.finishTimeMs = Math.max(500, now - race.startTime);
      racer.finishPosition = race.nextPosition++;

      const finalElapsedMin = racer.finishTimeMs / 60000;
      racer.cpm = Number((racer.totalGraphemes / finalElapsedMin).toFixed(1));
      racer.wpm = Number(((racer.totalGraphemes / 5) / finalElapsedMin).toFixed(1));
      racer.maxWpm = Math.max(racer.maxWpm, racer.wpm);

      io.to(code).emit('player_finished', {
        guestId: racer.guestId,
        nickname: racer.nickname,
        finishPosition: racer.finishPosition,
        finishTimeMs: racer.finishTimeMs,
        wpm: racer.wpm,
        cpm: racer.cpm,
        accuracy: racer.accuracy
      });

      // Check if all connected racers have finished
      const remainingActive = Array.from(race.racers.values()).filter(
        (r) => !r.finished && !r.disconnected
      );
      if (remainingActive.length === 0) {
        finalizeMultiplayerRace(io, code);
      }
    }
  });
}

module.exports = {
  registerRaceHandlers
};
