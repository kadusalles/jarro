class AudioVisualizer {
    constructor() {
        this.waveformCanvas = document.getElementById('waveform-canvas');
        this.spectrumCanvas = document.getElementById('spectrum-canvas');
        this.waveformCtx = this.waveformCanvas.getContext('2d');
        this.spectrumCtx = this.spectrumCanvas.getContext('2d');

        this.connectionStatus = document.getElementById('connection-status');
        this.rmsLevel = document.getElementById('rms-level');
        this.sampleRate = document.getElementById('sample-rate');
        this.fpsCounter = document.getElementById('fps-counter');

        this.waveformBuffer = [];
        this.spectrumBuffer = [];
        this.currentRms = 0;

        this.lastFrameTime = 0;
        this.frameCount = 0;
        this.fps = 0;

        this.websocket = null;
        this.isConnected = false;

        this.initCanvas();
        this.connect();
        this.startRenderLoop();
    }

    initCanvas() {
        const resize = () => {
            this.waveformCanvas.width = this.waveformCanvas.offsetWidth;
            this.waveformCanvas.height = this.waveformCanvas.offsetHeight;
            this.spectrumCanvas.width = this.spectrumCanvas.offsetWidth;
            this.spectrumCanvas.height = this.spectrumCanvas.offsetHeight;
        };

        resize();
        window.addEventListener('resize', resize);
    }

    connect() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws`;

        this.websocket = new WebSocket(wsUrl);

        this.websocket.onopen = () => {
            this.isConnected = true;
            this.connectionStatus.textContent = 'CONNECTED';
            this.connectionStatus.classList.add('connected');
            console.log('WebSocket connected');
        };

        this.websocket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.waveformBuffer = data.waveform || [];
                this.spectrumBuffer = data.fft || [];
                this.currentRms = data.rms || 0;
                
                if (data.sample_rate) {
                    this.sampleRate.textContent = data.sample_rate;
                }
            } catch (e) {
                console.error('Error parsing WebSocket message:', e);
            }
        };

        this.websocket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        this.websocket.onclose = () => {
            this.isConnected = false;
            this.connectionStatus.textContent = 'DISCONNECTED';
            this.connectionStatus.classList.remove('connected');
            console.log('WebSocket disconnected, reconnecting...');
            
            setTimeout(() => this.connect(), 2000);
        };
    }

    startRenderLoop() {
        const render = (timestamp) => {
            this.updateFPS(timestamp);
            this.renderWaveform();
            this.renderSpectrum();
            this.updateRmsDisplay();

            requestAnimationFrame(render);
        };

        requestAnimationFrame(render);
    }

    updateFPS(timestamp) {
        this.frameCount++;
        
        if (timestamp - this.lastFrameTime >= 1000) {
            this.fps = this.frameCount;
            this.fpsCounter.textContent = this.fps;
            this.frameCount = 0;
            this.lastFrameTime = timestamp;
        }
    }

    renderWaveform() {
        const ctx = this.waveformCtx;
        const canvas = this.waveformCanvas;
        const width = canvas.width;
        const height = canvas.height;

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);

        if (this.waveformBuffer.length === 0) return;

        ctx.strokeStyle = '#00ff41';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00ff41';

        ctx.beginPath();

        const step = width / this.waveformBuffer.length;
        const centerY = height / 2;

        for (let i = 0; i < this.waveformBuffer.length; i++) {
            const x = i * step;
            const y = centerY + (this.waveformBuffer[i] * centerY * 0.9);

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.stroke();
    }

    renderSpectrum() {
        const ctx = this.spectrumCtx;
        const canvas = this.spectrumCanvas;
        const width = canvas.width;
        const height = canvas.height;

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);

        if (this.spectrumBuffer.length === 0) return;

        const barWidth = width / this.spectrumBuffer.length;

        for (let i = 0; i < this.spectrumBuffer.length; i++) {
            const barHeight = this.spectrumBuffer[i] * height * 0.95;
            const x = i * barWidth;
            const y = height - barHeight;

            const gradient = ctx.createLinearGradient(0, y, 0, height);
            gradient.addColorStop(0, '#00ff41');
            gradient.addColorStop(1, '#003311');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth - 1, barHeight);

            ctx.shadowBlur = 6;
            ctx.shadowColor = '#00ff41';
        }
    }

    updateRmsDisplay() {
        this.rmsLevel.textContent = `RMS: ${this.currentRms.toFixed(3)}`;
    }
}

// CRT Controls
function toggleControls() {
    const panel = document.getElementById('controls-panel');
    const button = document.getElementById('toggle-controls');
    
    if (panel.style.display === 'none') {
        panel.style.display = 'block';
        button.textContent = '[HIDE]';
    } else {
        panel.style.display = 'none';
        button.textContent = '[SETTINGS]';
    }
}

function updateDisplacementScale(value) {
    const filter = document.getElementById('despMap');
    if (filter) {
        filter.setAttribute('scale', value);
        console.log('Scale updated to:', value);
    }
    document.getElementById('scale-value').textContent = value;
}

function updateFilterPosition(axis, value) {
    const filter = document.getElementById('SphereMapTest');
    if (filter) {
        filter.setAttribute(axis, value);
        console.log(`Filter ${axis} updated to:`, value);
    }
    document.getElementById(`${axis}-filter-value`).textContent = value;
}

function updateFilterDimension(dimension, value) {
    const filter = document.getElementById('SphereMapTest');
    if (filter) {
        filter.setAttribute(dimension, value);
        console.log(`Filter ${dimension} updated to:`, value);
    }
    document.getElementById(`${dimension}-filter-value`).textContent = value;
}

function updateRootDimension(dimension, value) {
    const root = document.getElementById('svg-root');
    if (root) {
        root.setAttribute(dimension, value);
        console.log(`Root ${dimension} updated to:`, value);
    }
    document.getElementById(`${dimension}-root-value`).textContent = value;
}

document.addEventListener('DOMContentLoaded', () => {
    new AudioVisualizer();
    
    // Setup slider event listeners
    const scaleSlider = document.getElementById('scale-slider');
    if (scaleSlider) {
        scaleSlider.addEventListener('input', (e) => {
            updateDisplacementScale(e.target.value);
        });
    }
    
    // x/y Filter position
    const xFilterSlider = document.getElementById('x-filter-slider');
    if (xFilterSlider) {
        xFilterSlider.addEventListener('input', (e) => {
            updateFilterPosition('x', e.target.value);
        });
    }
    
    const yFilterSlider = document.getElementById('y-filter-slider');
    if (yFilterSlider) {
        yFilterSlider.addEventListener('input', (e) => {
            updateFilterPosition('y', e.target.value);
        });
    }
    
    // w/h Filter dimensions
    const wFilterSlider = document.getElementById('w-filter-slider');
    if (wFilterSlider) {
        wFilterSlider.addEventListener('input', (e) => {
            updateFilterDimension('width', e.target.value);
        });
    }
    
    const hFilterSlider = document.getElementById('h-filter-slider');
    if (hFilterSlider) {
        hFilterSlider.addEventListener('input', (e) => {
            updateFilterDimension('height', e.target.value);
        });
    }
    
    // w/h Root dimensions
    const wRootSlider = document.getElementById('w-root-slider');
    if (wRootSlider) {
        wRootSlider.addEventListener('input', (e) => {
            updateRootDimension('width', e.target.value);
        });
    }
    
    const hRootSlider = document.getElementById('h-root-slider');
    if (hRootSlider) {
        hRootSlider.addEventListener('input', (e) => {
            updateRootDimension('height', e.target.value);
        });
    }
});
