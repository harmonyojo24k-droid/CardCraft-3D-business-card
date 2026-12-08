import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import "./App.css";
import SunsetBackground from "./SunsetBackground";

// --- SVG ICONS ---
const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

const ICONS = {
  fashion: "M12 2l2.5 3 4 1-2 3.5L18 13l-3 1.5L14 19l-2-1-2 1-1-4.5L6 13l1.5-3.5L5.5 6l4-1L12 2z",
  food: "M4 12h16M6 12a6 6 0 0112 0M12 12v6M8 18h8",
  beauty: "M12 3l2 5 5 1-4 4 1 5-4-2-4 2 1-5-4-4 5-1L12 3z",
  realestate: "M3 11l9-8 9 8M5 10v10h14V10M9 20v-6h6v6",
  tech: "M4 6h16v12H4zM8 10h2M8 14h2M14 10h4M14 14h4",
  health: "M12 21s-7-4.5-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.5-9 9-9 9z",
  photo: "M4 7h3l2-2h6l2 2h3v13H4zM12 11a3 3 0 100 6 3 3 0 000-6z",
  other: "M12 4v16M4 12h16",
  phone: "M5 4h4l2 5-2.5 1.5a12 12 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
  mail: "M4 5h16v14H4zM4 7l8 6 8-6",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2 2.5 2 15 0 18M12 3c-2 2.5-2 15 0 18",
  insta: "M4 4h16v16H4zM12 9a3 3 0 100 6 3 3 0 000-6zM17 5h.01",
  pin: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z M12 10a3 3 0 100-6 3 3 0 000 6z",
  check: "M5 13l4 4L19 7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  play: "M5 3l14 9-14 9V3z",
  pause: "M6 4h4v16H6zm8 0h4v16h-4z",
  music: "M9 18V5l12-2v13M9 9l12-2M9 18a3 3 0 11-6 0 3 3 0 016 0zm12-2a3 3 0 11-6 0 3 3 0 016 0z",
  rotate: "M3 12a9 9 0 109-9 9 9 0 00-6 2.3L3 7M3 3v4h4",
  trash: "M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2",
  download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"
};

const COUNTRIES = [
  { name: "Nigeria", code: "234", short: "NG" }, { name: "Ghana", code: "233", short: "GH" },
  { name: "Kenya", code: "254", short: "KE" }, { name: "South Africa", code: "27", short: "ZA" },
  { name: "United States", code: "1", short: "US" }, { name: "United Kingdom", code: "44", short: "UK" },
  { name: "India", code: "91", short: "IN" }, { name: "Indonesia", code: "62", short: "ID" },
  { name: "Brazil", code: "55", short: "BR" }, { name: "France", code: "33", short: "FR" },
  { name: "Germany", code: "49", short: "DE" }, { name: "Canada", code: "1", short: "CA" },
  { name: "Australia", code: "61", short: "AU" }, { name: "UAE", code: "971", short: "AE" },
];

const BUSINESS = [
  { id: "fashion", label: "Fashion" }, { id: "food", label: "Food & Drink" },
  { id: "beauty", label: "Beauty" }, { id: "realestate", label: "Real Estate" },
  { id: "tech", label: "Technology" }, { id: "health", label: "Health & Wellness" },
  { id: "photo", label: "Photography" }, { id: "other", label: "Other" },
];

const TEMPLATES = [
  { id: "navy", name: "Navy", bg: "#0F2440", accent: "#C5A880", text: "#FFFFFF", sub: "#A8B4C3", line: "rgba(255,255,255,0.18)" },
  { id: "charcoal", name: "Charcoal", bg: "#1A1A1A", accent: "#C5A880", text: "#FFFFFF", sub: "#A3A3A3", line: "rgba(255,255,255,0.18)" },
  { id: "ivory", name: "Ivory", bg: "#FAF8F3", accent: "#0F2440", text: "#1A1A1A", sub: "#6B7280", line: "#E5E0D5" },
  { id: "olive", name: "Olive", bg: "#2C2E26", accent: "#D4C5A0", text: "#FFFFFF", sub: "#B8BAAE", line: "rgba(255,255,255,0.15)" },
];

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Lora:wght@600;700&family=Playfair+Display:wght@700&family=Plus+Jakarta+Sans:wght@600;700&family=Space+Grotesk:wght@600;700&display=swap";

const NAME_FONTS = [
  { id: "jakarta", label: "Modern Sans", css: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif' },
  { id: "grotesk", label: "Tech Grotesk", css: '"Space Grotesk", system-ui, sans-serif' },
  { id: "playfair", label: "Editorial Serif", css: '"Playfair Display", Georgia, serif' },
  { id: "lora", label: "Classic Serif", css: '"Lora", Georgia, serif' },
  { id: "cinzel", label: "Luxury Display", css: '"Cinzel", Georgia, serif' },
];

function Logo() {
  return (
    <div className="cc-logo-row">
      <div className="cc-logo-mark">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="2.5" stroke="#C5A880" strokeWidth="1.6"/><path d="M7 9h.01M7 12h6M7 15h3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/><circle cx="17" cy="14.5" r="2" stroke="#C5A880" strokeWidth="1.4"/></svg>
      </div>
      <div>
        <div className="cc-logo-text">CARDCRAFT</div>
        <div className="cc-logo-sub">DIGITAL BUSINESS CARDS</div>
      </div>
    </div>
  );
}

function CountryPicker({ value, onChange, country, setCountry, placeholder }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = COUNTRIES.find(c => c.code === country) || COUNTRIES[0];
  const filtered = COUNTRIES.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.code.includes(search));

  return (
    <div className="cc-country-wrap">
      <div className="cc-country-row">
        <button type="button" onClick={() => setOpen(!open)} className="cc-country"><span className="cc-country-code">{selected.short}</span> +{selected.code} <span className="cc-chevron">▾</span></button>
        <input type="tel" value={value} onChange={e => { let v = e.target.value.replace(/\D/g, ""); if (v.startsWith("0")) v = v.slice(1); onChange(v); }} placeholder={placeholder} autoComplete="off" className="cc-input cc-phone-input" />
      </div>
      {open && (
        <div className="cc-dropdown">
          <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search country..." autoComplete="off" className="cc-input cc-search" />
          <div className="cc-dropdown-list">
            {filtered.map(c => (
              <button key={c.name} type="button" onClick={() => { setCountry(c.code); setOpen(false); setSearch(""); }} className="cc-dropdown-item">
                <span><span className="cc-country-code">{c.short}</span> {c.name}</span><span className="cc-muted">+{c.code}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="cc-will-be">Will be: +{country}{value || "___"}</div>
    </div>
  );
}

function RealQrImage({ value, size = 148 }) {
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    let active = true;
    const payload = value && value.trim() ? value : "https://example.com";
    QRCode.toDataURL(payload, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0f172a",
        light: "#ffffff"
      }
    })
      .then(url => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (!qrDataUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 11,
          color: "#0f172a",
          textAlign: "center",
          padding: 8
        }}
      >
        Generating QR...
      </div>
    );
  }

  return (
    <img
      src={qrDataUrl}
      alt="QR Code"
      style={{ width: size, height: size, borderRadius: "8px", display: "block" }}
    />
  );
}

export default function App() {
  const [editingImage, setEditingImage] = useState(null);
  const [tempImageSrc, setTempImageSrc] = useState(null);
  const [imageScale, setImageScale] = useState(1);
  const [baseFitScale, setBaseFitScale] = useState(1);
  const [imageRotate, setImageRotate] = useState(0);

  const [imagePos, setImagePos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [businessType, setBusinessType] = useState("fashion");
  const [country, setCountry] = useState("234");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [brandLogo, setBrandLogo] = useState(null);
  const [template, setTemplate] = useState(TEMPLATES[0]);
  const [nameFont, setNameFont] = useState(NAME_FONTS[0]);
  const [qrTab, setQrTab] = useState("whatsapp");
  const [copiedQr, setCopiedQr] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const [errors, setErrors] = useState({});

  const ytIframeRef = useRef(null);

  useEffect(() => {
    const existingLink = document.querySelector(`link[href="${GOOGLE_FONTS_HREF}"]`);
    if (!existingLink) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = GOOGLE_FONTS_HREF;
      document.head.appendChild(link);
    }
  }, []);

  const sendYouTubeCommand = (func) => {
    const win = ytIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
  };

  const toggleMusic = () => {
    if (isPlayingMusic) {
      sendYouTubeCommand("pauseVideo");
      setIsPlayingMusic(false);
    } else {
      sendYouTubeCommand("playVideo");
      setIsPlayingMusic(true);
    }
  };

  const handleNextStep = () => {
    const newErrors = {};
    if (!fullName.trim()) newErrors.fullName = "Full name is required";
    if (!jobTitle.trim()) newErrors.jobTitle = "Job title is required";
    if (!company.trim()) newErrors.company = "Company name is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setStep(2);
  };

  const handleFileSelect = (e, targetType) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const previewSize = 200;
          const scaleX = previewSize / img.width;
          const scaleY = previewSize / img.height;
          const fitScale = Math.min(scaleX, scaleY);

          setBaseFitScale(fitScale);
          setImageScale(fitScale);
          setImageRotate(0);
          setImagePos({ x: 0, y: 0 });
          setTempImageSrc(reader.result);
          setEditingImage(targetType);
        };
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - imagePos.x, y: e.clientY - imagePos.y };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setImagePos({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      dragStartRef.current = { x: e.touches[0].clientX - imagePos.x, y: e.touches[0].clientY - imagePos.y };
    }
  };

  const handleTouchMove = (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    setImagePos({
      x: e.touches[0].clientX - dragStartRef.current.x,
      y: e.touches[0].clientY - dragStartRef.current.y
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const saveCroppedImage = () => {
    if (!tempImageSrc) return;
    const img = new Image();
    img.src = tempImageSrc;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const outputSize = 500;
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, outputSize, outputSize);

      if (editingImage === 'avatar') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
        ctx.clip();
      }

      ctx.save();
      ctx.translate(outputSize / 2, outputSize / 2);
      const ratio = outputSize / 200;
      ctx.translate(imagePos.x * ratio, imagePos.y * ratio);
      ctx.rotate((imageRotate * Math.PI) / 180);
      const finalScale = imageScale * ratio;
      ctx.scale(finalScale, finalScale);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();

      if (editingImage === 'avatar') {
        ctx.restore();
      }

      const dataUrl = canvas.toDataURL("image/png");
      if (editingImage === 'avatar') {
        setAvatar(dataUrl);
      } else if (editingImage === 'logo') {
        setBrandLogo(dataUrl);
      }
      setEditingImage(null);
      setTempImageSrc(null);
    };
  };

  const businessLabel = BUSINESS.find(b => b.id === businessType)?.label || businessType;
  const cleanPhone = phone.replace(/\D/g, "").replace(/^0+/, "");
  const formattedPhone = cleanPhone ? `+${country}${cleanPhone}` : "";
  const whatsappUrl = cleanPhone ? `https://wa.me/${country}${cleanPhone}` : "https://wa.me/";

  const formatWebsiteUrl = (raw) => {
    const trimmed = (raw || "").trim();
    if (!trimmed) return "";
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const normalizedWebsite = formatWebsiteUrl(website) || "https://example.com";

  const qrWarning =
    qrTab === "whatsapp" && !cleanPhone
      ? "Enter a phone/WhatsApp number above so the WhatsApp QR links to your number."
      : qrTab === "email" && !email.trim()
      ? "Enter an email address above so the Email QR has a recipient."
      : "";

  const getQRDataString = () => {
    if (qrTab === "whatsapp") return whatsappUrl;
    if (qrTab === "email") return `mailto:${email.trim() || "hello@example.com"}`;
    if (qrTab === "website") return normalizedWebsite;
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${fullName || "Business Card"}`,
      jobTitle ? `TITLE:${jobTitle}` : "",
      company ? `ORG:${company}` : "",
      formattedPhone ? `TEL;TYPE=CELL:${formattedPhone}` : "",
      email.trim() ? `EMAIL:${email.trim()}` : "",
      website.trim() ? `URL:${formatWebsiteUrl(website)}` : "",
      address.trim() ? `ADR:;;${address.trim()}` : "",
      "END:VCARD"
    ]
      .filter(Boolean)
      .join("\n");
  };

  const qrValue = getQRDataString();

  const handleCopyQrData = () => {
    navigator.clipboard?.writeText(qrValue).then(() => {
      setCopiedQr(true);
      setTimeout(() => setCopiedQr(false), 1800);
    });
  };

  const getFileSlug = () =>
    (fullName || "business-card")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "business-card";

  const downloadVCard = () => {
    const vcardLines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${fullName || "Contact"};;;;`,
      `FN:${fullName || "Contact"}`,
      jobTitle ? `TITLE:${jobTitle}` : "",
      company ? `ORG:${company}` : "",
      formattedPhone ? `TEL;TYPE=CELL:${formattedPhone}` : "",
      email.trim() ? `EMAIL:${email.trim()}` : "",
      website.trim() ? `URL:${formatWebsiteUrl(website)}` : "",
      address.trim() ? `ADR;TYPE=WORK:;;${address.trim()};;;;` : "",
      "END:VCARD"
    ].filter(Boolean);

    const blob = new Blob([vcardLines.join("\r\n")], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${getFileSlug()}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const download3DCardHtml = async () => {
    const escapeHtml = (str = "") =>
      String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const displayWebsite = formatWebsiteUrl(website);
    let qrDataUrl = "";
    try {
      qrDataUrl = await QRCode.toDataURL(qrValue || "https://example.com", {
        width: 240,
        margin: 2,
        errorCorrectionLevel: "M",
        color: { dark: "#0f172a", light: "#ffffff" }
      });
    } catch {
      qrDataUrl = "";
    }

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(fullName || "Business Card")} - 3D Card</title>
  <link rel="stylesheet" href="${GOOGLE_FONTS_HREF}" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #0b1120;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      padding: 20px;
      color: #fff;
      gap: 14px;
    }
    .hint {
      font-size: 12px;
      color: #94a3b8;
    }
    .scene {
      width: 100%;
      max-width: 390px;
      aspect-ratio: 1.6 / 1;
      perspective: 1000px;
      cursor: pointer;
    }
    .card {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .card.is-flipped {
      transform: rotateY(180deg);
    }
    .face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-radius: 16px;
      padding: 20px;
      background: ${template.bg};
      color: ${template.text};
      border: 1px solid ${template.line};
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.45);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .back {
      transform: rotateY(180deg);
    }
    .top-row {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid ${template.accent};
      flex-shrink: 0;
    }
    .meta {
      min-width: 0;
      flex: 1;
    }
    .name {
      font-family: ${nameFont.css};
      font-size: 17px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .role {
      font-size: 12px;
      color: ${template.accent};
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .company {
      font-size: 11px;
      color: ${template.sub};
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .back-body {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      min-width: 0;
    }
    .details {
      font-size: 11px;
      line-height: 1.55;
      color: ${template.sub};
      min-width: 0;
      flex: 1;
    }
    .details div {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .details strong {
      color: ${template.text};
    }
    .qr-box {
      background: #ffffff;
      padding: 6px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .qr-box img {
      width: 72px;
      height: 72px;
      display: block;
    }
    .flip-btn {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #fff;
      padding: 8px 16px;
      border-radius: 999px;
      font-size: 12px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="hint">Tap or click the card to flip</div>
  <div class="scene" id="scene" role="button" tabindex="0" aria-label="Flip business card">
    <div class="card${isFlipped ? " is-flipped" : ""}" id="card">
      <div class="face front">
        <div class="top-row">
          ${avatar ? `<img class="avatar" src="${avatar}" alt="${escapeHtml(fullName)}" />` : ""}
          <div class="meta">
            <div class="name">${escapeHtml(fullName || "Your Name")}</div>
            <div class="role">${escapeHtml(jobTitle || "Your Role")}</div>
            <div class="company">${escapeHtml(company || "Company")}</div>
          </div>
        </div>
        <div class="details">
          ${formattedPhone ? `<div><strong>Phone:</strong> ${escapeHtml(formattedPhone)}</div>` : ""}
          ${email ? `<div><strong>Email:</strong> ${escapeHtml(email)}</div>` : ""}
        </div>
      </div>
      <div class="face back">
        <div class="top-row">
          ${brandLogo ? `<img class="avatar" src="${brandLogo}" alt="${escapeHtml(company)} logo" />` : ""}
          <div class="meta">
            <div class="name">${escapeHtml(company || "Company")}</div>
            <div class="role">${escapeHtml(businessLabel)}</div>
          </div>
        </div>
        <div class="back-body">
          <div class="details">
            ${displayWebsite ? `<div><strong>Web:</strong> ${escapeHtml(displayWebsite)}</div>` : ""}
            ${address ? `<div><strong>Location:</strong> ${escapeHtml(address)}</div>` : ""}
            <div><strong>QR:</strong> ${escapeHtml(qrTab.toUpperCase())}</div>
          </div>
          ${qrDataUrl ? `<div class="qr-box"><img src="${qrDataUrl}" alt="QR Code" /></div>` : ""}
        </div>
      </div>
    </div>
  </div>
  <button class="flip-btn" id="flipBtn" type="button">Flip Card</button>
  <script>
    const scene = document.getElementById("scene");
    const card = document.getElementById("card");
    const flipBtn = document.getElementById("flipBtn");
    const toggle = () => card.classList.toggle("is-flipped");
    scene.addEventListener("click", toggle);
    flipBtn.addEventListener("click", toggle);
    scene.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${getFileSlug()}-3d.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="cc-app">
      <SunsetBackground />
      <iframe
        ref={ytIframeRef}
        title="Flying - Peder B. Helland"
        src="https://www.youtube.com/embed/1ZYbU82GVz4?enablejsapi=1&loop=1&playlist=1ZYbU82GVz4"
        allow="autoplay; encrypted-media"
        style={{
          position: "fixed",
          width: "1px",
          height: "1px",
          opacity: 0,
          pointerEvents: "none",
          bottom: 0,
          right: 0
        }}
      />

      <header className="cc-header">
        <Logo />
        <div className="cc-header-actions">
          <span className="cc-pill">STEP {step}/2</span>
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlayingMusic ? "Pause music" : "Play music"}
            className={`cc-music-btn ${isPlayingMusic ? "playing" : ""}`}
          >
            <Icon d={isPlayingMusic ? ICONS.pause : ICONS.play} size={13} />
            <Icon d={ICONS.music} size={13} />
          </button>
        </div>
      </header>

      <section className="cc-hero">
        <h1>Craft Your <span>3D Card</span></h1>
        <p>Create an interactive digital business card in seconds</p>
      </section>

      <main className="cc-main">
        <div className="cc-glass-3d cc-form-card">
          {step === 1 ? (
            <>
              <div className="cc-section-head">
                <h2>Identity & Brand</h2>
                <p>Tell us who you are and what you do</p>
              </div>

              <label className="cc-label">Full Name</label>
              <input
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. Amara Okafor"
                className={`cc-input ${errors.fullName ? "cc-input-error" : ""}`}
              />
              {errors.fullName && <div className="cc-field-error-text">{errors.fullName}</div>}

              <label className="cc-label">Job Title</label>
              <input
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                placeholder="e.g. Creative Director"
                className={`cc-input ${errors.jobTitle ? "cc-input-error" : ""}`}
              />
              {errors.jobTitle && <div className="cc-field-error-text">{errors.jobTitle}</div>}

              <label className="cc-label">Company / Brand</label>
              <input
                value={company}
                onChange={e => setCompany(e.target.value)}
                placeholder="e.g. Studio Kora"
                className={`cc-input ${errors.company ? "cc-input-error" : ""}`}
              />
              {errors.company && <div className="cc-field-error-text">{errors.company}</div>}

              <label className="cc-label">Category</label>
              <div className="cc-business-grid">
                {BUSINESS.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBusinessType(b.id)}
                    className={`cc-business ${businessType === b.id ? "active" : ""}`}
                  >
                    <Icon d={ICONS[b.id]} size={15} />
                    <span>{b.label}</span>
                    {businessType === b.id && <span className="cc-check"><Icon d={ICONS.check} size={14} /></span>}
                  </button>
                ))}
              </div>

              <button type="button" onClick={handleNextStep} className="cc-btn-primary">
                <span>Continue</span>
                <Icon d={ICONS.arrow} size={16} />
              </button>
            </>
          ) : (
            <>
              <div className="cc-section-head">
                <h2>Contact & Style</h2>
                <p>Add contact details, photos, and pick a card theme</p>
              </div>

              <label className="cc-label">Phone / WhatsApp</label>
              <CountryPicker
                value={phone}
                onChange={setPhone}
                country={country}
                setCountry={setCountry}
                placeholder="8012345678"
              />

              <label className="cc-label">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="hello@studiokora.com"
                className="cc-input"
              />

              <label className="cc-label">Website</label>
              <input
                type="url"
                value={website}
                onChange={e => setWebsite(e.target.value)}
                onBlur={() => {
                  if (website.trim()) setWebsite(formatWebsiteUrl(website));
                }}
                placeholder="https://studiokora.com"
                className="cc-input"
              />

              <label className="cc-label">Location / Address</label>
              <input
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Lagos, Nigeria"
                className="cc-input"
              />

              <label className="cc-label">Photos</label>
              <div className="cc-photo-grid">
                <div className="cc-photo-box">
                  {avatar ? (
                    <img src={avatar} alt="Avatar" className="cc-photo-img" />
                  ) : (
                    <div className="cc-photo-empty">
                      <Icon d={ICONS.photo} size={18} />
                      <span>Avatar</span>
                    </div>
                  )}
                </div>
                <div className="cc-photo-box">
                  {brandLogo ? (
                    <img src={brandLogo} alt="Brand logo" className="cc-photo-img" />
                  ) : (
                    <div className="cc-photo-empty">
                      <Icon d={ICONS.photo} size={18} />
                      <span>Logo</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="cc-photo-grid">
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <label className="cc-upload-btn" style={{ flex: 1, marginTop: 0 }}>
                    {avatar ? "Replace Avatar" : "Upload Avatar"}
                    <input type="file" accept="image/*" hidden onChange={e => handleFileSelect(e, "avatar")} />
                  </label>
                  {avatar && (
                    <button
                      type="button"
                      onClick={() => setAvatar(null)}
                      aria-label="Remove avatar"
                      className="cc-upload-btn"
                      style={{ marginTop: 0, padding: "4px 8px" }}
                    >
                      <Icon d={ICONS.trash} size={13} />
                    </button>
                  )}
                </div>

                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <label className="cc-upload-btn" style={{ flex: 1, marginTop: 0 }}>
                    {brandLogo ? "Replace Logo" : "Upload Logo"}
                    <input type="file" accept="image/*" hidden onChange={e => handleFileSelect(e, "logo")} />
                  </label>
                  {brandLogo && (
                    <button
                      type="button"
                      onClick={() => setBrandLogo(null)}
                      aria-label="Remove logo"
                      className="cc-upload-btn"
                      style={{ marginTop: 0, padding: "4px 8px" }}
                    >
                      <Icon d={ICONS.trash} size={13} />
                    </button>
                  )}
                </div>
              </div>

              <label className="cc-label">Theme</label>
              <div className="cc-templates">
                {TEMPLATES.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplate(t)}
                    className={`cc-template ${template.id === t.id ? "active" : ""}`}
                  >
                    <span className="cc-dot" style={{ background: t.bg }} />
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>

              <label className="cc-label">Name Font</label>
              <div className="cc-templates">
                {NAME_FONTS.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setNameFont(f)}
                    className={`cc-template ${nameFont.id === f.id ? "active" : ""}`}
                    style={{ fontFamily: f.css }}
                  >
                    <span>{f.label}</span>
                  </button>
                ))}
              </div>

              <label className="cc-label">QR Code Generator</label>
              <div className="cc-templates" style={{ marginBottom: "10px" }}>
                {[
                  { id: "whatsapp", label: "WhatsApp" },
                  { id: "email", label: "Email" },
                  { id: "website", label: "Website" },
                  { id: "vcard", label: "vCard" }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setQrTab(tab.id)}
                    className={`cc-template ${qrTab === tab.id ? "active" : ""}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {qrWarning && (
                <div className="cc-field-error-text" style={{ marginBottom: "10px" }}>
                  {qrWarning}
                </div>
              )}

              <div
                style={{
                  background: "rgba(15, 23, 42, 0.55)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  borderRadius: "14px",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "16px"
                }}
              >
                <div style={{ background: "#ffffff", padding: "10px", borderRadius: "12px" }}>
                  <RealQrImage value={qrValue} size={144} />
                </div>
                <div
                  style={{
                    width: "100%",
                    fontSize: "11px",
                    color: "#94a3b8",
                    wordBreak: "break-all",
                    textAlign: "center"
                  }}
                >
                  {qrValue}
                </div>
                <button
                  type="button"
                  onClick={handleCopyQrData}
                  className="cc-upload-btn"
                  style={{ marginTop: 0, padding: "6px 12px", fontSize: "11px" }}
                >
                  {copiedQr ? "Copied QR Link / Data" : "Copy QR Data"}
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, marginBottom: 6 }}>
                <span className="cc-label" style={{ margin: 0 }}>3D Card Preview (Tap to Flip)</span>
                <button
                  type="button"
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="cc-upload-btn"
                  style={{ marginTop: 0, padding: "4px 10px", fontSize: "11px", display: "flex", alignItems: "center", gap: 4 }}
                >
                  <Icon d={ICONS.rotate} size={12} />
                  <span>{isFlipped ? "Show Front" : "Flip Card"}</span>
                </button>
              </div>

              <div className="cc-card-scene" onClick={() => setIsFlipped(!isFlipped)}>
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.6 }}
                  style={{
                    width: "100%",
                    maxWidth: "360px",
                    aspectRatio: "1.6 / 1",
                    position: "relative",
                    transformStyle: "preserve-3d"
                  }}
                >
                  {/* FRONT FACE */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      background: template.bg,
                      color: template.text,
                      border: `1px solid ${template.line}`,
                      borderRadius: "16px",
                      padding: "20px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      overflow: "hidden"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                      {avatar && (
                        <img
                          src={avatar}
                          alt={fullName || "Avatar"}
                          style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover", border: `2px solid ${template.accent}`, flexShrink: 0 }}
                        />
                      )}
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontFamily: nameFont.css, fontWeight: 700, fontSize: 16, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {fullName || "Your Name"}
                        </div>
                        <div style={{ color: template.accent, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {jobTitle || "Your Role"}
                        </div>
                        <div style={{ color: template.sub, fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {company || "Company"}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: template.sub, minWidth: 0 }}>
                      {formattedPhone && <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{formattedPhone}</div>}
                      {email && <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email}</div>}
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                      background: template.bg,
                      color: template.text,
                      border: `1px solid ${template.line}`,
                      borderRadius: "16px",
                      padding: "20px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      overflow: "hidden"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: 1 }}>
                        {brandLogo && (
                          <img
                            src={brandLogo}
                            alt={company || "Logo"}
                            style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: `2px solid ${template.accent}`, flexShrink: 0 }}
                          />
                        )}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {company || "Company"}
                          </div>
                          <div style={{ color: template.accent, fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {businessLabel}
                          </div>
                        </div>
                      </div>
                      <div style={{ background: "#ffffff", padding: "5px", borderRadius: "8px", flexShrink: 0 }}>
                        <RealQrImage value={qrValue} size={68} />
                      </div>
                    </div>

                    <div style={{ fontSize: 10, color: template.sub, lineHeight: 1.45, minWidth: 0 }}>
                      {formatWebsiteUrl(website) && (
                        <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {formatWebsiteUrl(website)}
                        </div>
                      )}
                      {address && (
                        <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          Location: {address}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>

              <button type="button" onClick={download3DCardHtml} className="cc-btn-primary">
                <Icon d={ICONS.download} size={16} />
                <span>Download 3D Card (.html)</span>
              </button>

              <button
                type="button"
                onClick={downloadVCard}
                className="cc-btn-back"
                style={{ width: "100%", marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              >
                <Icon d={ICONS.download} size={15} />
                <span>Save Contact (.vcf)</span>
              </button>

              <div className="cc-actions">
                <button type="button" onClick={() => setStep(1)} className="cc-btn-back">
                  Back
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {editingImage && tempImageSrc && (
        <div
          className="cc-modal-overlay"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="cc-glass-3d cc-modal-content">
            <div className="cc-section-head">
              <h2>Adjust Image</h2>
              <p>Drag to position, zoom, or rotate</p>
            </div>
            <div className="cc-crop-preview-container">
              <div
                className="cc-crop-window"
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
              >
                <img
                  src={tempImageSrc}
                  alt="Crop preview"
                  draggable={false}
                  style={{
                    transform: `translate(${imagePos.x}px, ${imagePos.y}px) scale(${imageScale}) rotate(${imageRotate}deg)`,
                    maxWidth: "none",
                    userSelect: "none",
                    cursor: isDragging ? "grabbing" : "grab"
                  }}
                />
              </div>
            </div>

            <label className="cc-label">Zoom</label>
            <input
              type="range"
              min={baseFitScale * 0.5}
              max={baseFitScale * 3}
              step="0.01"
              value={imageScale}
              onChange={e => setImageScale(parseFloat(e.target.value))}
              style={{ width: "100%" }}
            />

            <div className="cc-actions">
              <button
                type="button"
                onClick={() => setImageRotate(r => (r + 90) % 360)}
                className="cc-btn-back"
              >
                <Icon d={ICONS.rotate} size={16} />
              </button>
              <button
                type="button"
                onClick={() => { setEditingImage(null); setTempImageSrc(null); }}
                className="cc-btn-back"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveCroppedImage}
                className="cc-btn-primary cc-btn-small"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}