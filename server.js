
/* =========================
   LINKGRAB BACKEND
========================= */

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "20kb" }));


// =========================
// PLATFORM DOMAINS
// =========================

const platforms = {
    instagram: [
        "instagram.com"
    ],

    youtube: [
        "youtube.com",
        "youtu.be"
    ],

    tiktok: [
        "tiktok.com"
    ]
};


// =========================
// DETECT PLATFORM
// =========================

function detectPlatform(hostname) {
    const host = hostname.toLowerCase();

    for (const platform in platforms) {
        const domains = platforms[platform];

        const matched = domains.some(domain => {
            return host === domain ||
                   host.endsWith("." + domain);
        });

        if (matched) {
            return platform;
        }
    }

    return null;
}


// =========================
// DETECT CONTENT TYPE
// =========================

function detectContentType(platform, pathname) {
    const path = pathname.toLowerCase();

    if (platform === "instagram") {
        if (path.startsWith("/reel/")) {
            return "Instagram Reel";
        }

        if (path.startsWith("/p/")) {
            return "Instagram Post";
        }

        if (path.startsWith("/tv/")) {
            return "Instagram Video";
        }

        return "Instagram Content";
    }

    if (platform === "youtube") {
        if (path.startsWith("/shorts/")) {
            return "YouTube Shorts";
        }

        if (path.startsWith("/watch")) {
            return "YouTube Video";
        }

        if (
            path.startsWith("/@") ||
            path.startsWith("/channel/") ||
            path.startsWith("/c/") ||
            path.startsWith("/user/")
        ) {
            return "YouTube Channel";
        }

        return "YouTube Content";
    }

    if (platform === "tiktok") {
        if (path.includes("/video/")) {
            return "TikTok Video";
        }

        if (path.startsWith("/@")) {
            return "TikTok Profile";
        }

        return "TikTok Content";
    }

    return "Unknown Content";
}


// =========================
// HEALTH CHECK
// =========================

app.get("/", (req, res) => {
    res.json({
        app: "LinkGrab Backend",
        status: "online",
        version: "1.0.0"
    });
});


// =========================
// RESOLVE URL
// =========================

app.post("/api/resolve", (req, res) => {
    const rawURL = req.body.url;

    if (typeof rawURL !== "string" || !rawURL.trim()) {
        return res.status(400).json({
            success: false,
            error: "URL is required."
        });
    }

    let parsedURL;

    try {
        parsedURL = new URL(rawURL);
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: "Invalid URL."
        });
    }

    if (parsedURL.protocol !== "https:") {
        return res.status(400).json({
            success: false,
            error: "Only HTTPS URLs are supported."
        });
    }

    const platform = detectPlatform(
        parsedURL.hostname
    );

    if (!platform) {
        return res.status(400).json({
            success: false,
            error: "Unsupported platform."
        });
    }

    const contentType = detectContentType(
        platform,
        parsedURL.pathname
    );

    return res.json({
        success: true,
        platform: platform,
        content_type: contentType,
        original_url: parsedURL.href,
        status: "recognized",
        message: "URL successfully recognized."
    });
});


// =========================
// START SERVER
// =========================

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        "LinkGrab backend running on port " + PORT
    );
});
