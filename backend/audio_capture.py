import sounddevice as sd
import numpy as np
from queue import Queue
from typing import Optional

class AudioCapture:
    def __init__(
        self,
        sample_rate: int = 44100,
        block_size: int = 2048,
        channels: int = 1,
        device: Optional[int] = None
    ):
        self.sample_rate = sample_rate
        self.block_size = block_size
        self.channels = channels
        self.device = device
        self.audio_queue = Queue(maxsize=10)
        self.stream = None

    def _audio_callback(self, indata, frames, time, status):
        if status:
            print(f"Audio status: {status}")
        self.audio_queue.put(indata.copy())

    def start(self):
        self.stream = sd.InputStream(
            device=self.device,
            channels=self.channels,
            samplerate=self.sample_rate,
            blocksize=self.block_size,
            callback=self._audio_callback
        )
        self.stream.start()
        print(f"Audio capture started: {self.sample_rate}Hz, {self.block_size} samples")

    def stop(self):
        if self.stream:
            self.stream.stop()
            self.stream.close()
            self.stream = None
        print("Audio capture stopped")

    def get_audio_data(self) -> Optional[np.ndarray]:
        if not self.audio_queue.empty():
            return self.audio_queue.get()
        return None

    def is_running(self) -> bool:
        return self.stream is not None and self.stream.active
