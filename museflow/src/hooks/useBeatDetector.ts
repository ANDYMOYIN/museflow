// MuseFlow — Beat detection hook using Web Audio API

import { useRef, useEffect, useCallback } from 'react';
import { useMusicStore } from '../stores/useMusicStore';

interface BeatData {
  lowFreq: number;    // 0-1 bass
  midFreq: number;    // 0-1 mid
  highFreq: number;   // 0-1 high
  average: number;    // 0-1 average
  beat: boolean;      // true on beat
}

export function useBeatDetector(audioEl: HTMLAudioElement | null): { getData: () => BeatData } {
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const dataRef = useRef<BeatData>({ lowFreq: 0, midFreq: 0, highFreq: 0, average: 0, beat: false });
  const prevAvgRef = useRef(0);

  useEffect(() => {
    if (!audioEl) return;

    const setup = () => {
      if (!ctxRef.current) {
        ctxRef.current = new AudioContext();
        analyserRef.current = ctxRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
        analyserRef.current.smoothingTimeConstant = 0.7;
      }
      if (!sourceRef.current) {
        try {
          sourceRef.current = ctxRef.current.createMediaElementSource(audioEl);
          sourceRef.current.connect(analyserRef.current!);
          analyserRef.current!.connect(ctxRef.current.destination);
        } catch {
          // Already connected
        }
      }
    };

    audioEl.addEventListener('play', setup, { once: true });
    return () => { audioEl.removeEventListener('play', setup); };
  }, [audioEl]);

  const getData = useCallback((): BeatData => {
    const analyser = analyserRef.current;
    if (!analyser) return dataRef.current;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    const third = Math.floor(bufferLength / 3);
    const low = dataArray.slice(0, third).reduce((a, b) => a + b, 0) / third / 255;
    const mid = dataArray.slice(third, third * 2).reduce((a, b) => a + b, 0) / third / 255;
    const high = dataArray.slice(third * 2).reduce((a, b) => a + b, 0) / third / 255;
    const avg = (low + mid + high) / 3;

    const beat = avg > prevAvgRef.current * 1.3 && avg > 0.15;
    prevAvgRef.current = avg;

    const result = { lowFreq: low, midFreq: mid, highFreq: high, average: avg, beat };
    dataRef.current = result;
    return result;
  }, []);

  return { getData };
}
