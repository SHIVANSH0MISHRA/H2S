# VaultMark

VaultMark is a complete full-stack Digital Asset Protection application. It fingerprints (pHash) and invisibly watermarks (LSB steganography) images and videos to prove structural similarity and embedded ownership across the web.

## Startup Instructions
You can launch the entire system with Docker Compose!
```bash
docker compose up --build
```
*Wait for Docker to seed the database and bring up node instances.*

**URLs:**
- **Frontend / Browser UI:** [http://localhost:3000](http://localhost:3000)
- **API Server:** [http://localhost:3001](http://localhost:3001)

## 60-Second Demo Script
1. Open http://localhost:3000 and view the dashboard. Notice 3 seeded demos.
2. Click **Protect My Asset** and upload an image. You'll see the async process execute, generating a raw perceptual hash payload and injecting LSB steganography natively.
3. Download the protected frame from the UI.
4. Modify the downloaded file (compress it slightly or crop it).
5. Head to **Detect Theft** and upload the modified replica.
6. VaultMark calculates Hamming Distances internally to match the asset, achieving confidence scores and forcefully extracting the underlying watermark to definitively prove ownership!

## Architecture Diagram
```text
[Frontend: Next.js 14] <---> (HTTP Multi-part Uploads) <---> [Backend: Fastify API]
                                                                     |
                                                           [BullMQ / Redis] 
                                                                     |
                                                 -----------------------------------------
                                                 |                                       |
                                         [Protect Worker]                        [Detect Worker]
                                         - FFmpeg Framing                        - Hamming Distance Calc
                                         - pHash Generator                       - LSB Extractor
                                         - LSB Injector                                  |
                                                 |                                       |
                                                 -----------------------------------------
                                                                     |
                                                              [PostgreSQL] (Assets / Detections schemas)
```

## Team Responsibilities

| Role | Responsibilities |
| ---- | ---------------- |
| Frontend Dev | Next.js 14 App router, Tailwind Dark themes, Status polls |
| Backend API  | Node Fastify routing, Multipart storage streams |
| Algo Dev     | Hand-rolled DCT for `sharp`, bitwise LSB operations |
| DevOps       | Docker orchestration, Postgres seeding |

## Judge Q&A

**Q: Are you using an NPM package for pHash?**
A: Absolutely not. The pHash algorithm is implemented entirely from scratch utilizing raw pixel channels from `sharp`. We resize grayscale pixels into a 32x32 array, explicitly calculate the 2-Dimensional Discrete Cosine Transform (DCT Matrix multiplication), and utilize the low-frequency 8x8 matrix elements to map boolean states based on arithmetic variance. It is completely bespoke.

**Q: How does the steganography work?**
A: We take sequential bits sequentially translated from the target string payload ("USER:x|ASSET:y"). We force `sharp` to strip alpha bytes producing deterministic R-G-B flows. The lowest boolean bit (Least Significant Bit) of each RED channel is overwritten dynamically. When extracted, we dynamically reassemble bytes from those altered pixels. The resulting image retains near-lossless visual parity to the human eye.

**Q: How are you managing Video content?**
A: We intercept video extensions and employ `fluent-ffmpeg` dynamically locally prior to job delegation. We extract 5 evenly-spaced timestamps based on video chronologies into standalone image buffers. Each buffer processes the aforementioned algorithm flow securely before being individually stored.
