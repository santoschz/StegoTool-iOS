# 🔐 StegoTool-iOS

> **Advanced Steganography for Scriptable (iOS)**. Hide text inside images securely using pure JavaScript, overcoming iOS memory limitations via Chunked Transfer Protocols.

[![Platform](https://img.shields.io/badge/Platform-iOS-lightgrey.svg)](https://www.apple.com/ios/)
[![Engine](https://img.shields.io/badge/Engine-Scriptable-blue.svg)](https://scriptable.app/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**StegoTool** allows you to embed secret messages into photos directly from your iPhone/iPad. Unlike standard scripts, this tool uses a custom architecture to process high-resolution images without crashing the Scriptable memory bridge.

---

### 🛡️ Why use StegoTool-iOS?

Most steganography tools are web-based, requiring you to upload personal photos to unknown servers. **StegoTool-iOS runs 100% locally on your device.**

* ✅ **Zero-Knowledge Privacy:** No internet required. No data ever leaves your phone.
* ✅ **Lossless Quality:** No compression artifacts (crucial for steganography) if shared as a generic file.
* ✅ **Native & Mobile:** Unlike Python or Go libraries that require a PC/Server, this runs natively on iOS via Scriptable.
* ✅ **Advanced Engineering:** It employs a custom *Full Duplex Chunked Protocol* to process high-res images within the strictly sandboxed memory limits of the iPhone.

## 🚀 Features

* **LSB (Least Significant Bit) Encoding:** Modifications are invisible to the naked eye.
* **Memory Safe Architecture:** Uses a custom *Full Duplex Chunked Protocol* to inject and retrieve image data in small packets, bypassing the `null is not an object` memory error common in iOS WebViews.
* **Async Polling:** Prevents execution timeouts during heavy processing.
* **Offline & Private:** All processing happens locally on your device. No servers involved.
* **Auto-Resize:** Automatically optimizes images (default 600px) to balance quality and performance.

## 📥 Installation

1.  Install the [Scriptable App](https://scriptable.app/) from the App Store.
2.  Copy the content of `src/StegoTool.js`.
3.  Open Scriptable, create a new script named `StegoTool`.
4.  Paste the code and save.

## 📖 Usage

### 1. Encrypt (Hide Message)
1.  Run the script and select **Encrypt**.
2.  Choose a photo from your library.
3.  Type your secret message.
4.  Wait for the processing logs (`Injecting...` -> `Processing...` -> `Downloading...`).
5.  The image will be saved to your **Photos** app.

> **⚠️ CRITICAL WARNING:** When sharing the image, you MUST send it as a **FILE** (e.g., via AirDrop, Email Attachment, iCloud Drive, or Telegram as 'File').
> 
> Sending via WhatsApp, Messenger, or Instagram will **compress the image** (JPG conversion), destroying the hidden bits and the message forever.

### 2. Decrypt (Read Message)
1.  Run the script and select **Decrypt**.
2.  Select the image containing the secret.
3.  The hidden message will appear in a popup.

---

## 🛠 Technical Details

This project solves the "Bridge Timeout" and "Memory Limit" issues in Scriptable when handling Base64 strings larger than ~2MB.

### The Architecture: "Spoon-Feeding"
Instead of passing the full image to the HTML5 Canvas in one go, StegoTool uses a bidirectional stream:

1.  **Injection:** The Base64 string is sliced into `15kb` chunks and injected sequentially into the WebView's memory buffer.
2.  **Processing:** The JS engine inside the WebView processes the image pixels asynchronously using `setTimeout` to keep the UI responsive.
3.  **Polling:** The main script polls the engine status (`IDLE` -> `PROCESSING` -> `READY`) every 500ms.
4.  **Extraction:** The result is downloaded in chunks to reconstruct the final image.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

*Made with ❤️ and JavaScript.*
