# 🛡️ StegoTool: Operations Security & Advanced Usage

This guide provides deep technical insights and "Forensic Stealth" techniques to maximize your privacy when using StegoTool-iOS.

---

## 🔠 Technical Constraints & Support

### Character Support
To ensure data integrity, StegoTool uses specific encoding logic.
* **Supported:** Standard ASCII, Latin-1 (Spanish accents, ñ, etc.), and common symbols.
* **Experimental:** Complex Emojis or non-Latin alphabets (Cyrillic, Arabic, Kanji). While AES handles them, they significantly increase the binary payload size and may lead to capacity errors.

### Capacity Limits
The storage capacity is a function of the selected resolution. Each pixel can store 1 bit of encrypted data (in the Blue channel).

The technical formula for estimated capacity is:
$$Capacity (Bytes) \approx \frac{Width \times Height}{8}$$

| Mode | Resolution | Max Capacity (Chars) | Best for... |
| :--- | :--- | :--- | :--- |
| **Safe** | 600px | ~45,000 | Quick secrets, recovery phrases. |
| **HD** | 1000px | ~125,000 | Long documents, sensitive lists. |
| **Ultra** | 1280px | ~200,000 | Massive source code or books. |

---

## 🕵️ Forensic Stealth (Cleaning your Tracks)

By default, iOS adds metadata to images saved from third-party apps. Follow these steps to achieve "Zero-Trace" status:

### 1. The Metadata Wipe
Images saved via Scriptable may contain an "Imported from Scriptable" tag in the EXIF data.
* **The Fix:** Once the stego-image is in your gallery, **Duplicate** the photo and **Delete** the original one. The duplicate will have its own system metadata.

### 2. Chronological Camouflage
A new encrypted image appearing at the top of your gallery might be suspicious.
* **The Fix:** On the duplicated image, swipe up and tap **"Adjust Date & Time"**. Move the date back by months or years. The image will "sink" into your past photos, making it invisible to a casual scroll.

---

## 🔐 The "Crop-Lock" Protocol (Physical 2FA)

One of the most powerful features of StegoTool is its interaction with iOS's non-destructive editing. You can use a physical crop as a "dead man's switch".



### How to use the Crop-Lock:
1.  **Locking:** After generating your secure image, use the native iOS Photos editor to **crop** the image slightly (even by 1mm). 
    * *Result:* The pixel map is altered. If someone tries to run StegoTool on this image, it will return an error or noise because the Seeded PRNG cannot find the correct coordinates.
2.  **Unlocking:** When you need to read the message, go to the photo, tap **Edit**, and select **"Revert to Original"**.
    * *Result:* iOS restores the exact original pixel matrix. Now, StegoTool can successfully decrypt the message.

---

## ⚠️ Important Warnings

* **Cloud Compression:** If you have "Optimize iPhone Storage" enabled in iCloud, your phone might replace the high-res PNG with a low-res version to save space. Always keep the original file in the "Files" app for 100% safety.
* **Screenshotting:** Never try to decrypt a screenshot of a stego-image. Screenshots compress data and destroy the Least Significant Bits (LSB).