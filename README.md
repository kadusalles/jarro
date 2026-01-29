# Audio Visualizer - Raspberry Pi CRT Monitor

Sistema de visualização de áudio em tempo real com estética de monitor CRT vintage, projetado para Raspberry Pi.

## Características

- **Captura de áudio em tempo real** via sounddevice
- **Processamento FFT** para análise espectral
- **WebSocket** para comunicação bidirecional
- **Interface fullscreen** com estética CRT (scanlines, glow, flicker)
- **Renderização otimizada** via Canvas API
- **Preparado para expansão**: reconhecimento de voz, síntese TTS, automação GPIO

## Estrutura do Projeto

```
Jarro/
├── backend/
│   ├── __init__.py
│   ├── audio_capture.py      # Captura de áudio com sounddevice
│   ├── audio_processor.py    # Processamento FFT e normalização
│   └── websocket_server.py   # Servidor FastAPI + WebSocket
├── frontend/
│   ├── index.html            # Interface principal
│   ├── style.css             # Estética CRT
│   └── visualizer.js         # Renderização Canvas + WebSocket client
├── config/
│   └── settings.json         # Configurações do sistema
├── main.py                   # Ponto de entrada
└── requirements.txt          # Dependências Python
```

## Instalação

### 1. Dependências do Sistema (Raspberry Pi OS)

```bash
sudo apt update
sudo apt install -y python3-pip python3-venv portaudio19-dev chromium-browser
```

### 2. Criar Ambiente Virtual

```bash
cd /home/kadusalles/Codiggo/Jarro
python3 -m venv venv
source venv/bin/activate
```

### 3. Instalar Dependências Python

```bash
pip install -r requirements.txt
```

## Execução Manual

```bash
source venv/bin/activate
python main.py
```

Abra o navegador em: **http://localhost:8000**

## Execução em Fullscreen (Chromium)

```bash
chromium-browser --kiosk --noerrdialogs --disable-infobars --app=http://localhost:8000
```

## Configuração de Autostart

### Opção 1: Autostart Desktop (LXDE/Pixel)

Criar arquivo `~/.config/autostart/audio-visualizer.desktop`:

```ini
[Desktop Entry]
Type=Application
Name=Audio Visualizer
Exec=/home/kadusalles/Codiggo/Jarro/start.sh
X-GNOME-Autostart-enabled=true
```

### Opção 2: Systemd Service

Criar arquivo `/etc/systemd/system/audio-visualizer.service`:

```ini
[Unit]
Description=Audio Visualizer Service
After=network.target sound.target

[Service]
Type=simple
User=kadusalles
WorkingDirectory=/home/kadusalles/Codiggo/Jarro
ExecStart=/home/kadusalles/Codiggo/Jarro/venv/bin/python main.py
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Ativar:

```bash
sudo systemctl enable audio-visualizer.service
sudo systemctl start audio-visualizer.service
```

## Configuração

Edite `config/settings.json` para ajustar:

- **sample_rate**: Taxa de amostragem (padrão: 44100 Hz)
- **block_size**: Tamanho do buffer (padrão: 2048 samples)
- **fft_size**: Resolução do espectro de frequência
- **device**: ID do dispositivo de áudio (null = padrão do sistema)

## Dispositivos de Áudio

Listar dispositivos disponíveis:

```python
import sounddevice as sd
print(sd.query_devices())
```

## Expansões Futuras

### Reconhecimento de Voz (Vosk)

```bash
pip install vosk
```

### Síntese de Voz (eSpeak)

```bash
sudo apt install espeak
pip install pyttsx3
```

### Automação GPIO

```bash
pip install RPi.GPIO gpiozero
```

## Troubleshooting

### Erro: "PortAudio library not found"

```bash
sudo apt install portaudio19-dev
pip install --upgrade sounddevice
```

### Erro: "No audio device found"

Verifique dispositivos conectados:

```bash
arecord -l
```

### Performance baixa no RPi

- Reduza `fft_size` para 1024
- Ajuste `fps_target` para 20-25
- Diminua `sample_rate` para 22050

## Licença

Projeto de código aberto para fins educacionais.
