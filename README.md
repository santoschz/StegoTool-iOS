# 🔐 StegoTool-iOS

> **Military-Grade Steganography for Scriptable (iOS)**. Encrypt and hide messages inside images locally using AES-256 and Seeded Spread Spectrum Dispersion.

[![Platform](https://img.shields.io/badge/Platform-iOS-lightgrey.svg)](https://www.apple.com/ios/)
[![Engine](https://img.shields.io/badge/Engine-Scriptable-blue.svg)](https://scriptable.app/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**StegoTool** is a high-performance privacy tool that allows you to embed encrypted secrets into photos directly from your iPhone/iPad. By combining AES-256 encryption with a custom "Spoon-Feeding" architecture, it bypasses iOS memory limits to process high-resolution images 100% offline.

---

### 🛡️ Why StegoTool-iOS?

Most steganography tools are web-based, forcing you to upload personal photos to unknown servers. **StegoTool-iOS runs 100% locally on your device.**

* 🔒 **Military-Grade Security:** Messages are encrypted with **AES-256 (CBC/GCM)** before being hidden. Even if the data is extracted, it remains unreadable without your password.
* 🕵️ **Advanced Stealth (Spread Spectrum):** Bits are not stored linearly. A **Seeded PRNG** (Pseudo-Random Number Generator) uses your password to disperse bits across the image, making forensic detection significantly harder.
* ✅ **Zero-Knowledge Privacy:** No internet required. Your photos and secrets never leave your phone.
* ✅ **Dynamic Quality:** Choose between **Safe (600px)**, **HD (1000px)**, or **Ultra (1280px)** resolutions to balance capacity and device performance.

---

### 🛡️ Why use StegoTool-iOS?

Most steganography tools are web-based, requiring you to upload personal photos to unknown servers. **StegoTool-iOS runs 100% locally on your device.**

* ✅ **Zero-Knowledge Privacy:** No internet required. No data ever leaves your phone.
* ✅ **Lossless Quality:** No compression artifacts (crucial for steganography) if shared as a generic file.
* ✅ **Native & Mobile:** Unlike Python or Go libraries that require a PC/Server, this runs natively on iOS via Scriptable.
* ✅ **Advanced Engineering:** It employs a custom *Full Duplex Chunked Protocol* to process high-res images within the strictly sandboxed memory limits of the iPhone.

## 🚀 Key Features

* **AES-256 Encryption:** Powered by CryptoJS for robust, industry-standard data protection.
* **Spread Spectrum Dispersion:** Uses a seeded random algorithm to scatter bits, preventing the "top-left noise" pattern typical in basic LSB tools.
* **Memory-Safe Architecture:** Employs a *Full Duplex Chunked Protocol* to handle large images within the strictly sandboxed memory limits of iOS WebViews.
* **Async Polling:** Prevents execution timeouts during intensive pixel manipulation.
* **Lossless Export:** Saves results in PNG format to ensure bit-perfect data retention.

---

## 📥 Installation

1. Install the [Scriptable App](https://scriptable.app/) from the App Store.
2. Copy the content of `src/StegoTool.js`.
3. Open Scriptable, create a new script named `StegoTool`.
4. Paste the code and save.

---

## 📖 Usage

### 1. Encrypt (Hide & Protect)
1. Run the script and select your desired **Quality/Resolution**.
2. Choose a photo from your library.
3. Type your **Secret Message**.
4. Set a **Security Password** (this will be used for both encryption and the random dispersion pattern).
5. The processed image will be saved to your **Photos** app.

> [!CAUTION]
> **CRITICAL:** You MUST share the image as a **FILE** (via AirDrop, Email Attachment, or Files app). 
> Sending via WhatsApp, Messenger, or Discord will compress the image and **destroy the hidden data**.

### 2. Decrypt (Extract & Unlock)
1. Run the script and select **Decrypt**.
2. Select the stego-image from your gallery.
3. Enter the **Password**.
4. If the password is correct, your hidden message will be decrypted and displayed.

---

## 🛠 Technical Details

### The "Spoon-Feeding" Protocol
Scriptable limits the amount of data that can be passed between the native app and the JavaScript WebView. StegoTool solves this by:
1. **Slicing:** The Base64 image string is cut into `10kb` packets.
2. **Sequential Injection:** Packets are fed into a memory buffer inside the WebView.
3. **Seeded Random Walk:** Instead of `i++` linear writing, the engine uses:
   `pixelIdx = Math.floor(rng() * totalPixels);`
   This ensures that the hidden data "blends" into the natural noise of the image.

### Cryptographic Flow
1. **PBKDF2:** Derives a 256-bit key from your password.
2. **AES-256:** Encrypts the plaintext message.
3. **LSB Encoding:** Injects the resulting ciphertext into the least significant bits of the Blue channel across random pixel coordinates.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
*Developed by **santo / santoschz** - Driven by privacy and engineering.*