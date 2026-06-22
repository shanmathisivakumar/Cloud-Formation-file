class StreamService {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private userId: string = '38db6a01-b3d3-4168-b49b-de4993af8cc9';
  private baseUrl: string = 'http://localhost:8000';
  private eventSource: EventSource | null = null;
  private audioProcessor: ScriptProcessorNode | null = null;

  private onTranscriptCallback: ((text: string) => void) | null = null;
  private onAIResponseCallback: ((text: string) => void) | null = null;
  private onAudioCallback: ((data: ArrayBuffer) => void) | null = null;
  private onErrorCallback: ((error: any) => void) | null = null;
  private onSpeakingCallback: ((isSpeaking: boolean) => void) | null = null;

  async connect(): Promise<string> {
    // this.userId = `user_${Date.now()}`;
    this.userId = `38db6a01-b3d3-4168-b49b-de4993af8cc9`;
    console.log('[Stream] Connecting with userId:', this.userId);

    this.audioContext = new AudioContext({ sampleRate: 16000 });

    this.eventSource = new EventSource(`${this.baseUrl}/api/v1/stream/events/${this.userId}`);

    this.eventSource.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log('[Stream] Received message:', message.type);

        switch (message.type) {
          case 'transcript':
            this.onTranscriptCallback?.(message.text);
            break;
          case 'ai-response':
            this.onAIResponseCallback?.(message.text);
            break;
          case 'audio':
            const audioData = this.base64ToArrayBuffer(message.data);
            this.onAudioCallback?.(audioData);
            break;
          case 'error':
            this.onErrorCallback?.(message.error);
            break;
        }
      } catch (error) {
        console.error('[Stream] Error parsing message:', error);
      }
    };

    this.eventSource.onerror = (error) => {
      console.error('[Stream] EventSource error:', error);
      this.onErrorCallback?.(error);
    };

    return this.userId;
  }

  async startRecording(): Promise<void> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
        },
      });

      console.log('[Stream] Media stream obtained');

      if (!this.audioContext) {
        this.audioContext = new AudioContext({ sampleRate: 16000 });
      }

      const source = this.audioContext.createMediaStreamSource(this.mediaStream);

      this.audioProcessor = this.audioContext.createScriptProcessor(4096, 1, 1);

      let silenceStart = Date.now();
      let isSpeaking = false;
      const SILENCE_THRESHOLD = 0.01;
      const SILENCE_DURATION = 200; //300
      const SEND_INTERVAL = 50; //100
      let lastSendTime = 0;

      this.audioProcessor.onaudioprocess = async (event) => {
        const inputData = event.inputBuffer.getChannelData(0);

        let sum = 0;
        for (let i = 0; i < inputData.length; i++) {
          sum += inputData[i] * inputData[i];
        }
        const rms = Math.sqrt(sum / inputData.length);

        if (rms > SILENCE_THRESHOLD) {
          if (!isSpeaking) {
            isSpeaking = true;
            this.onSpeakingCallback?.(true);
            console.log('[VAD] Speech detected');
          }
          silenceStart = Date.now();

          const now = Date.now();
          if (now - lastSendTime >= SEND_INTERVAL) {
            const pcmData = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              pcmData[i] = Math.max(-32768, Math.min(32767, inputData[i] * 32767));
            }

            await this.sendAudioData(pcmData.buffer);
            lastSendTime = now;
          }
        } else {
          if (isSpeaking && Date.now() - silenceStart > SILENCE_DURATION) {
            isSpeaking = false;
            this.onSpeakingCallback?.(false);
            console.log('[VAD] Speech ended');
          }
        }
      };

      source.connect(this.audioProcessor);
      this.audioProcessor.connect(this.audioContext.destination);

      console.log('[Stream] Recording started with VAD');
    } catch (error) {
      console.error('[Stream] Error starting recording:', error);
      throw error;
    }
  }

  private async sendAudioData(audioData: ArrayBuffer): Promise<void> {
    try {
      const base64Audio = this.arrayBufferToBase64(audioData);

      await fetch(`${this.baseUrl}/api/v1/stream/audio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.userId,
          audioData: base64Audio,
        }),
      });
    } catch (error) {
      console.error('[Stream] Error sending audio:', error);
    }
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  stopRecording(): void {
    console.log('[Stream] Stopping recording');

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioProcessor) {
      this.audioProcessor.disconnect();
      this.audioProcessor = null;
    }
  }



  async disconnect(): Promise<void> {
    console.log('[Stream] Disconnecting');

    this.stopRecording();

    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }
    debugger
this.userId = '38db6a01-b3d3-4168-b49b-de4993af8cc9';
    if (this.userId) {
      try {
        await fetch(`${this.baseUrl}/api/v1/stream/end-call`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: this.userId }),
        });
      } catch (error) {
        console.error('[Stream] Error ending call:', error);
      }
    }
  }

  onTranscript(callback: (text: string) => void): void {
    this.onTranscriptCallback = callback;
  }

  onAIResponse(callback: (text: string) => void): void {
    this.onAIResponseCallback = callback;
  }

  onAudio(callback: (data: ArrayBuffer) => void): void {
    this.onAudioCallback = callback;
  }

  onError(callback: (error: any) => void): void {
    this.onErrorCallback = callback;
  }

  onSpeaking(callback: (isSpeaking: boolean) => void): void {
    this.onSpeakingCallback = callback;
  }
}

export default new StreamService();










// import { io, Socket } from "socket.io-client";
// import * as mediasoupClient from "mediasoup-client";

// class StreamService {
//   private audioContext: AudioContext | null = null;
//   private mediaStream: MediaStream | null = null;
//   private userId: string = "38db6a01-b3d3-4168-b49b-de4993af8cc9";
//   private baseUrl: string = "http://localhost:8000";
//   private eventSource: EventSource | null = null;

//   // 🎧 SFU (Mediasoup) variables
//   private socket: Socket | null = null;
//   private device: mediasoupClient.Device | null = null;
//   private sendTransport: mediasoupClient.types.Transport | null = null;

//   private onTranscriptCallback: ((text: string) => void) | null = null;
//   private onAIResponseCallback: ((text: string) => void) | null = null;
//   private onAudioCallback: ((data: ArrayBuffer) => void) | null = null;
//   private onErrorCallback: ((error: any) => void) | null = null;
//   private onSpeakingCallback: ((isSpeaking: boolean) => void) | null = null;

//   // --------------------------------------------------
//   // 🔌 Connect to backend (REST + SFU)
//   // --------------------------------------------------
//   async connect(): Promise<string> {
//     console.log("[Stream] Connecting with userId:", this.userId);
//     this.audioContext = new AudioContext({ sampleRate: 16000 });

//     // ✅ Connect to REST events (AI, transcript, TTS)
//     this.eventSource = new EventSource(`${this.baseUrl}/api/v1/stream/events/${this.userId}`);
//     this.setupEventSource();

//     // ✅ Connect to SFU signaling server (WebSocket)
//     this.socket = io("ws://localhost:3005", {
//       transports: ["websocket"],
//     });

//     this.socket.on("connect", async () => {
//       console.log("[SFU] Connected:", this.socket?.id);
//       await this.loadDevice();
//     });

//     this.socket.on("connect_error", (err) => {
//       console.error("[SFU] Connection error:", err);
//     });

//     return this.userId;
//   }

//   // --------------------------------------------------
//   // 🧠 Load Mediasoup Device
//   // --------------------------------------------------
//   private async loadDevice() {
//     this.device = new mediasoupClient.Device();

//     const routerRtpCapabilities = await this.request("getRouterRtpCapabilities");
//     await this.device.load({ routerRtpCapabilities });

//     console.log("[SFU] Device loaded with RTP capabilities");
//   }

//   private async request(event: string, data?: any) {
//     return new Promise<any>((resolve) => {
//       this.socket?.emit(event, data, resolve);
//     });
//   }

//   // --------------------------------------------------
//   // 🎤 Start real-time audio streaming via SFU
//   // --------------------------------------------------
//   async startRecording(): Promise<void> {
//     try {
//       console.log("[Stream] Starting recording via SFU");
//       this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
//       const track = this.mediaStream.getAudioTracks()[0];

//       if (!this.device) {
//         console.warn("[SFU] Device not ready, retrying...");
//         await this.loadDevice();
//       }

//       // ✅ Create send transport
//       const transportInfo = await this.request("createTransport", { direction: "send" });
//       this.sendTransport = this.device!.createSendTransport(transportInfo);

//       this.sendTransport.on("connect", ({ dtlsParameters }, callback) => {
//         this.socket?.emit("connectTransport", { transportId: this.sendTransport?.id, dtlsParameters }, callback);
//       });

//       this.sendTransport.on("produce", async ({ kind, rtpParameters }, callback) => {
//         const { id } = await this.request("produce", {
//           transportId: this.sendTransport?.id,
//           kind,
//           rtpParameters,
//         });
//         callback({ id });
//       });

//       await this.sendTransport.produce({ track });
//       console.log("[SFU] Mic audio is now being sent to SFU");

//     } catch (error) {
//       console.error("[Stream] Error starting recording:", error);
//       this.onErrorCallback?.(error);
//     }
//   }

//   // --------------------------------------------------
//   // 📡 Fallback (REST-based audio streaming)
//   // --------------------------------------------------
//   private async sendAudioData(audioData: ArrayBuffer): Promise<void> {
//     try {
//       const base64Audio = this.arrayBufferToBase64(audioData);

//       await fetch(`${this.baseUrl}/api/v1/stream/audio`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           userId: this.userId,
//           audioData: base64Audio,
//         }),
//       });
//     } catch (error) {
//       console.error("[Stream] Error sending audio:", error);
//     }
//   }

//   // --------------------------------------------------
//   // 🧠 EventSource (AI transcript + responses)
//   // --------------------------------------------------
//   private setupEventSource() {
//     this.eventSource!.onmessage = (event) => {
//       try {
//         const message = JSON.parse(event.data);
//         console.log("[Stream] Received:", message.type);

//         switch (message.type) {
//           case "transcript":
//             this.onTranscriptCallback?.(message.text);
//             break;
//           case "ai-response":
//             this.onAIResponseCallback?.(message.text);
//             break;
//           case "audio":
//             const audioData = this.base64ToArrayBuffer(message.data);
//             this.onAudioCallback?.(audioData);
//             break;
//           case "error":
//             this.onErrorCallback?.(message.error);
//             break;
//         }
//       } catch (error) {
//         console.error("[Stream] Error parsing event:", error);
//       }
//     };

//     this.eventSource!.onerror = (error) => {
//       console.error("[Stream] EventSource error:", error);
//       this.onErrorCallback?.(error);
//     };
//   }

//   // --------------------------------------------------
//   // 🛑 Stop + Disconnect
//   // --------------------------------------------------
//   stopRecording(): void {
//     console.log("[Stream] Stopping recording");

//     if (this.mediaStream) {
//       this.mediaStream.getTracks().forEach((t) => t.stop());
//       this.mediaStream = null;
//     }

//     if (this.sendTransport) {
//       this.sendTransport.close();
//       this.sendTransport = null;
//     }
//   }

//   async disconnect(): Promise<void> {
//     console.log("[Stream] Disconnecting");

//     this.stopRecording();

//     if (this.socket) {
//       this.socket.disconnect();
//       this.socket = null;
//     }

//     if (this.eventSource) {
//       this.eventSource.close();
//       this.eventSource = null;
//     }

//     if (this.audioContext) {
//       await this.audioContext.close();
//       this.audioContext = null;
//     }

//     // Notify backend that call ended
//     try {
//       await fetch(`${this.baseUrl}/api/v1/stream/end-call`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ userId: this.userId }),
//       });
//     } catch (error) {
//       console.error("[Stream] Error ending call:", error);
//     }
//   }

//   // --------------------------------------------------
//   // 🔊 Utility: Base64 <-> Audio
//   // --------------------------------------------------
//   private arrayBufferToBase64(buffer: ArrayBuffer): string {
//     const bytes = new Uint8Array(buffer);
//     let binary = "";
//     for (let i = 0; i < bytes.byteLength; i++) {
//       binary += String.fromCharCode(bytes[i]);
//     }
//     return btoa(binary);
//   }

//   private base64ToArrayBuffer(base64: string): ArrayBuffer {
//     const binaryString = atob(base64);
//     const bytes = new Uint8Array(binaryString.length);
//     for (let i = 0; i < binaryString.length; i++) {
//       bytes[i] = binaryString.charCodeAt(i);
//     }
//     return bytes.buffer;
//   }

//   // --------------------------------------------------
//   // 🎯 Event handlers
//   // --------------------------------------------------
//   onTranscript(callback: (text: string) => void): void {
//     this.onTranscriptCallback = callback;
//   }

//   onAIResponse(callback: (text: string) => void): void {
//     this.onAIResponseCallback = callback;
//   }

//   onAudio(callback: (data: ArrayBuffer) => void): void {
//     this.onAudioCallback = callback;
//   }

//   onError(callback: (error: any) => void): void {
//     this.onErrorCallback = callback;
//   }

//   onSpeaking(callback: (isSpeaking: boolean) => void): void {
//     this.onSpeakingCallback = callback;
//   }
// }

// export default new StreamService();
