import numpy as np
from typing import Dict, List

class AudioProcessor:
    def __init__(self, sample_rate: int = 44100, fft_size: int = 2048):
        self.sample_rate = sample_rate
        self.fft_size = fft_size
        self.window = np.hanning(fft_size)
        
        self.noise_gate_threshold = 0.0059
        self.smoothing_factor = 0.5
        self.previous_waveform = None
        self.previous_fft = None

    def process_audio(self, audio_data: np.ndarray) -> Dict:
        if audio_data is None or len(audio_data) == 0:
            return self._empty_data()

        audio_mono = audio_data.flatten() if audio_data.ndim > 1 else audio_data
        
        audio_mono = self._apply_noise_gate(audio_mono)
        
        waveform = self._normalize_waveform(audio_mono)
        rms_level = self._calculate_rms(audio_mono)
        fft_data = self._calculate_fft(audio_mono)
        
        waveform = self._apply_smoothing(waveform, self.previous_waveform)
        fft_data = self._apply_smoothing(fft_data, self.previous_fft)
        
        self.previous_waveform = waveform.copy()
        self.previous_fft = fft_data.copy()

        return {
            "waveform": waveform.tolist(),
            "fft": fft_data.tolist(),
            "rms": float(rms_level),
            "sample_rate": self.sample_rate
        }

    def _normalize_waveform(self, data: np.ndarray) -> np.ndarray:
        max_val = np.max(np.abs(data))
        if max_val > 0:
            return data / max_val
        return data

    def _apply_noise_gate(self, data: np.ndarray) -> np.ndarray:
        rms = np.sqrt(np.mean(data**2))
        if rms < self.noise_gate_threshold:
            return np.zeros_like(data)
        return data
    
    def _apply_smoothing(self, current: np.ndarray, previous: np.ndarray) -> np.ndarray:
        if previous is None:
            return current
        return (self.smoothing_factor * current) + ((1 - self.smoothing_factor) * previous)

    def _calculate_rms(self, data: np.ndarray) -> float:
        return float(np.sqrt(np.mean(data**2)))

    def _calculate_fft(self, data: np.ndarray) -> np.ndarray:
        if len(data) < self.fft_size:
            data = np.pad(data, (0, self.fft_size - len(data)))
        elif len(data) > self.fft_size:
            data = data[:self.fft_size]

        windowed = data * self.window
        fft_result = np.fft.rfft(windowed)
        magnitude = np.abs(fft_result)

        magnitude = magnitude[:self.fft_size // 2]
        
        magnitude = self._apply_fft_threshold(magnitude)
        
        max_mag = np.max(magnitude)
        if max_mag > 0:
            magnitude = magnitude / max_mag

        return magnitude
    
    def _apply_fft_threshold(self, magnitude: np.ndarray) -> np.ndarray:
        threshold = np.max(magnitude) * 0.05
        magnitude[magnitude < threshold] = 0
        return magnitude

    def _empty_data(self) -> Dict:
        return {
            "waveform": [0.0] * self.fft_size,
            "fft": [0.0] * (self.fft_size // 2),
            "rms": 0.0,
            "sample_rate": self.sample_rate
        }
