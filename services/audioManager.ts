export type TrackName = 'menu' | 'ambient' | 'tension' | 'battle' | 'victory' | 'defeat';

const tracks: Record<TrackName, string> = {
  menu: 'https://cdn.pixabay.com/audio/2022/10/18/audio_169d7af020.mp3', // Dark, atmospheric
  ambient: 'https://cdn.pixabay.com/audio/2022/08/04/audio_2dde6431e5.mp3', // Cinematic, calm
  tension: 'https://cdn.pixabay.com/audio/2023/08/29/audio_386221d603.mp3', // Tense, mysterious
  battle: 'https://cdn.pixabay.com/audio/2022/11/22/audio_03d97f519b.mp3', // Epic, orchestral battle
  victory: 'https://cdn.pixabay.com/audio/2022/01/18/audio_131620c7e2.mp3', // Triumphant, hopeful
  defeat: 'https://cdn.pixabay.com/audio/2022/02/07/audio_c54b6113b2.mp3', // Somber, sad
};

let currentAudio: HTMLAudioElement | null = null;
let currentTrackName: TrackName | null = null;
let isMutedGlobally = false;
const globalVolume = 0.3;
const fadeDuration = 2000; // 2 seconds

const fade = (audio: HTMLAudioElement, to: number, duration: number, onComplete?: () => void) => {
  const from = audio.volume;
  const interval = 50;
  if (duration === 0) {
      audio.volume = to;
      if (onComplete) onComplete();
      return;
  }
  const step = (to - from) / (duration / interval);
  let currentVolume = from;

  const timer = setInterval(() => {
    currentVolume += step;
    if ((step > 0 && currentVolume >= to) || (step < 0 && currentVolume <= to)) {
      audio.volume = to;
      clearInterval(timer);
      if (onComplete) onComplete();
    } else {
      audio.volume = currentVolume;
    }
  }, interval);
};

export const playMusic = (trackName: TrackName) => {
  if (trackName === currentTrackName || !tracks[trackName]) return;

  const newAudio = new Audio(tracks[trackName]);
  newAudio.loop = true;
  newAudio.volume = 0;

  const oldAudio = currentAudio;
  if (oldAudio) {
    fade(oldAudio, 0, fadeDuration, () => {
        oldAudio.pause();
    });
  }

  newAudio.play().catch(e => console.error("Audio playback failed. User interaction might be required.", e));
  if (!isMutedGlobally) {
    fade(newAudio, globalVolume, fadeDuration);
  }

  currentAudio = newAudio;
  currentTrackName = trackName;
};

export const stopMusic = () => {
  if (currentAudio) {
    fade(currentAudio, 0, fadeDuration, () => {
        currentAudio?.pause();
        currentAudio = null;
    });
  }
  currentTrackName = null;
};

export const toggleMute = (): boolean => {
  isMutedGlobally = !isMutedGlobally;
  if (currentAudio) {
    if (isMutedGlobally) {
      fade(currentAudio, 0, 500); // Faster fade for mute
    } else {
      fade(currentAudio, globalVolume, 500);
    }
  }
  return isMutedGlobally;
}