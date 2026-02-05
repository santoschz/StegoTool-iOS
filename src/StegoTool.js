// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-gray; icon-glyph: user-secret;

/**
 * 🔐 StegoTool iOS
 * * A Scriptable-based steganography tool capable of hiding text inside images
 * using LSB (Least Significant Bit) manipulation.
 * * Features:
 * - Chunked Transfer Protocol to bypass iOS memory limits.
 * - Async Polling to prevent WebView timeouts.
 * - Local processing (Offline & Private).
 * * @version 1.0-stable
 * @author [santo/santoschz]
 * @license MIT
 */

// --- CONFIGURATION ---
const CONFIG = {
    resolution: 600,       // Max width/height in px. Higher = more text space but slower.
    chunkSize: 15000,      // Bytes per packet transfer (Safe range: 10k - 50k).
    timeoutAttempts: 30,   // Max polling attempts (30 * 0.5s = 15s max wait).
    pollInterval: 500,     // Time in ms between status checks.
    quality: "high"        // Internal flag for logs.
};

// --- MAIN ENTRY POINT ---
(async () => {
    const menu = new Alert();
    menu.title = `🔐 StegoTool v${"1.0"}`;
    menu.message = "Secure Steganography for iOS.\nSelect an operation:";
    menu.addAction("Encrypt (Hide Message)");
    menu.addAction("Decrypt (Read Message)");
    menu.addCancelAction("Cancel");

    const response = await menu.presentSheet();
    if (response === -1) return;

    const isEncrypting = (response === 0);
    await runStegoTool(isEncrypting);
})();

/**
 * Main execution logic
 * @param {boolean} isEncrypting - Mode of operation
 */
async function runStegoTool(isEncrypting) {
    try {
        // 1. Input Handling
        const originalImg = await Photos.fromLibrary();
        const img = resizeImage(originalImg, CONFIG.resolution);
        
        let secretText = "";
        if (isEncrypting) {
            secretText = await promptForText();
            if (!secretText) return;
        }

        console.log(`🧩 [1/5] Pre-processing image (${CONFIG.resolution}px)...`);
        // Crucial: Remove line breaks from Base64 to prevent JS injection errors
        const fullBase64 = Data.fromPNG(img).toBase64String().replace(/[\r\n]+/g, "");

        // 2. Initialize WebView Engine
        const wv = new WebView();
        await wv.loadHTML(getEngineHTML());

        // 3. Data Injection (Chunking)
        console.log("💉 [2/5] Injecting payload...");
        const totalIn = fullBase64.length;
        for (let i = 0; i < totalIn; i += CONFIG.chunkSize) {
            const chunk = fullBase64.substring(i, i + CONFIG.chunkSize);
            await wv.evaluateJavaScript(`appendInput("${chunk}")`);
        }

        // 4. Execution & Polling
        console.log("⚙️ [3/5] Processing logic...");
        const safeSecret = secretText.replace(/["\\]/g, ""); // Sanitize input
        
        const startSignal = await wv.evaluateJavaScript(`startProcessing(${isEncrypting}, "${safeSecret}")`);
        if (startSignal !== "STARTED") throw new Error(`Engine failed to start: ${startSignal}`);

        console.log("⏳ [4/5] Waiting for engine...");
        await waitForCompletion(wv);

        // 5. Download Result
        console.log("📥 [5/5] Downloading result...");
        const finalString = await downloadResult(wv);

        // 6. Handle Output
        await handleOutput(finalString);

    } catch (e) {
        console.error(e);
        await showAlert("Error", String(e));
    }
}

// --- CORE LOGIC HELPERS ---

async function promptForText() {
    const a = new Alert();
    a.title = "Secret Message";
    a.message = "Enter the text to hide. Avoid special emojis for max compatibility.";
    a.addTextField("Type here...");
    a.addAction("Encrypt");
    a.addCancelAction("Cancel");
    return (await a.present() === -1) ? null : a.textFieldValue(0);
}

async function waitForCompletion(wv) {
    let status = "PROCESSING";
    let attempts = 0;
    
    while (status === "PROCESSING" && attempts < CONFIG.timeoutAttempts) {
        attempts++;
        await new Promise(r => Timer.schedule(CONFIG.pollInterval, false, r));
        status = await wv.evaluateJavaScript(`getStatus()`);
        console.log(`   Status: ${status} (${attempts}/${CONFIG.timeoutAttempts})`);
    }

    if (status !== "READY") {
        if (status.startsWith("ERROR")) throw new Error(status);
        throw new Error("Operation timed out or failed.");
    }
}

async function downloadResult(wv) {
    const totalOut = await wv.evaluateJavaScript(`getOutputLength()`);
    let finalString = "";
    
    for (let i = 0; i < totalOut; i += CONFIG.chunkSize) {
        const chunk = await wv.evaluateJavaScript(`getOutputChunk(${i}, ${CONFIG.chunkSize})`);
        finalString += chunk;
    }
    return finalString;
}

async function handleOutput(resultString) {
    if (resultString.startsWith("IMG:")) {
        const raw = resultString.split(":")[1];
        const finalImg = Image.fromData(Data.fromBase64String(raw));
        await Photos.save(finalImg);
        await showAlert("Success!", "Stego-Image saved to Photos.\n\n⚠️ Share as FILE to preserve data.");
    } else if (resultString.startsWith("TXT:")) {
        const txt = resultString.split(":")[1];
        await showAlert("Decrypted Message", txt === "NO_MSG" ? "No hidden message detected." : txt);
    } else {
        throw new Error("Corrupt data received from engine.");
    }
}

// --- UTILITIES ---

function resizeImage(img, maxSide) {
    const w = img.size.width;
    const h = img.size.height;
    if (w <= maxSide && h <= maxSide) return img;
    const ratio = w / h;
    const newW = (w > h) ? maxSide : maxSide * ratio;
    const newH = (w > h) ? maxSide / ratio : maxSide;
    const draw = new DrawContext();
    draw.size = new Size(newW, newH);
    draw.drawImageInRect(img, new Rect(0, 0, newW, newH));
    return draw.getImage();
}

async function showAlert(title, msg) {
    const a = new Alert();
    a.title = title;
    a.message = msg;
    await a.present();
}

// --- HTML5 CANVAS ENGINE ---
function getEngineHTML() {
    return `
    <!DOCTYPE html>
    <html>
    <body>
    <canvas id="c"></canvas>
    <script>
    window.STATUS = "IDLE"; 
    window.INPUT_BUFFER = "";
    window.OUTPUT_BUFFER = "";

    function appendInput(chunk) {
        window.INPUT_BUFFER += chunk;
        return "OK";
    }

    function getStatus() { return window.STATUS; }
    function getOutputLength() { return window.OUTPUT_BUFFER.length; }
    function getOutputChunk(start, length) { return window.OUTPUT_BUFFER.substring(start, start + length); }

    function startProcessing(isEncrypt, secret) {
        window.STATUS = "PROCESSING";
        setTimeout(() => {
            try {
                let img = new Image();
                img.onload = function() {
                    let canvas = document.getElementById('c');
                    let ctx = canvas.getContext('2d');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    
                    let data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                    let msgSecret = secret + "\\0";

                    if (isEncrypt) {
                        let msgBin = "";
                        for (let i = 0; i < msgSecret.length; i++) {
                            let bin = msgSecret[i].charCodeAt(0).toString(2);
                            msgBin += "00000000".slice(bin.length) + bin;
                        }
                        if (msgBin.length > data.length / 4 * 3) {
                            window.STATUS = "ERROR: Message too long."; return;
                        }
                        let dataIdx = 0;
                        for (let i = 0; i < msgBin.length; i++) {
                            if ((dataIdx + 1) % 4 === 0) dataIdx++;
                            data[dataIdx] = (data[dataIdx] & 0xFE) | parseInt(msgBin[i]);
                            dataIdx++;
                        }
                        ctx.putImageData(ctx.getImageData(0, 0, canvas.width, canvas.height), 0, 0);
                        window.OUTPUT_BUFFER = "IMG:" + canvas.toDataURL("image/png").split(",")[1];
                        window.STATUS = "READY";
                    } else {
                        let bin = "", msg = "", dataIdx = 0;
                        while (dataIdx < data.length) {
                            if ((dataIdx + 1) % 4 === 0) dataIdx++;
                            bin += (data[dataIdx] & 1).toString();
                            dataIdx++;
                            if (bin.length === 8) {
                                let char = parseInt(bin, 2);
                                if (char === 0) break;
                                if (char < 32 && char !== 0) { window.STATUS = "ERROR: No message."; return; }
                                msg += String.fromCharCode(char);
                                bin = "";
                            }
                        }
                        window.OUTPUT_BUFFER = "TXT:" + (msg || "NO_MSG");
                        window.STATUS = "READY";
                    }
                };
                img.onerror = () => { window.STATUS = "ERROR: Image corrupt."; };
                img.src = "data:image/png;base64," + window.INPUT_BUFFER;
            } catch(e) { window.STATUS = "ERROR: " + e.message; }
        }, 50);
        return "STARTED";
    }
    </script>
    </body>
    </html>`;
}