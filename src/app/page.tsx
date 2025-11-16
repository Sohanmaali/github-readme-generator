"use client"
import React, { useEffect, useRef, useState } from "react";
import { marked } from "marked";

/**
 * README Generator component (TypeScript + Tailwind)
 *
 * - Tailwind classes kept from original file
 * - Uses local state instead of direct DOM manipulation
 * - Preview uses `marked`
 *
 * Usage: import and render <ReadmeGenerator /> in any page.
 */

/* ---- Types ---- */
type StyleSection = {
  align: "left" | "center" | "right";
  color: string;
  font: string;
  style: "normal" | "bold" | "italic";
};

type WorkRowWithUrl = {
  id: string;
  label?: string;
  name?: string;
  link?: string;
};

type WorkRowWithoutUrl = {
  id: string;
  label?: string;
  name?: string;
};

type Badge = {
  id: string;
  src: string;
  selected: boolean;
  link?: string;
};

/* ---- Utility ---- */
const uid = (p = "") => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}${p}`;

const initialBadges: Badge[] = [
  { id: "c", src: "https://img.shields.io/badge/C%20Language-%2300599C.svg?logo=c&logoColor=white", selected: false },
  { id: "cpp", src: "https://img.shields.io/badge/C++-%2300599C.svg?logo=c%2B%2B&logoColor=white", selected: false },
  { id: "csharp", src: "https://img.shields.io/badge/C%23-%23239120.svg?logo=csharp&logoColor=white", selected: false },
  { id: "go", src: "https://img.shields.io/badge/Go-%2300ADD8.svg?logo=go&logoColor=white", selected: false },
  { id: "js", src: "https://img.shields.io/badge/JavaScript-%23F7DF1E.svg?logo=javascript&logoColor=black", selected: false },
  { id: "ts", src: "https://img.shields.io/badge/TypeScript-%23007ACC.svg?logo=typescript&logoColor=white", selected: false },
  { id: "py", src: "https://img.shields.io/badge/Python-%233776AB.svg?logo=python&logoColor=white", selected: false },
  { id: "java", src: "https://img.shields.io/badge/Java-%23ED8B00.svg?logo=java&logoColor=white", selected: false },
  // you can add more here...
];

/* ---- Component ---- */
export default function ReadmeGenerator() {
  /* Text fields */
  const [greeting, setGreeting] = useState("Hi 👋, I'm");
  const [name, setName] = useState("Sohan Maali");
  const [subtitle, setSubtitle] = useState("A passionate frontend developer from India");
  const [about, setAbout] = useState(
    "🌱 I’m Full Stack Developer specializing in ReactJS, NextJS, NestJS, Dotnet and MongoDB/MySQL. Passionate about building scalable applications and interactive UIs with Core UI, Tailwind CSS, and Redux."
  );

  /* Styles */
  const [styles, setStyles] = useState<Record<string, StyleSection>>({
    title: { align: "left", color: "#ffffff", font: "default", style: "normal" },
    subtitle: { align: "left", color: "#ffffff", font: "default", style: "normal" },
    about: { align: "left", color: "#ffffff", font: "default", style: "normal" },
    work: { align: "left", color: "#ffffff", font: "default", style: "normal" },
    skills: { align: "left", color: "#ffffff", font: "default", style: "normal" }
  });

  const [openStyleModalFor, setOpenStyleModalFor] = useState<string | null>(null);

  /* Work rows */
  const [workWithUrl, setWorkWithUrl] = useState<WorkRowWithUrl[]>(() => [
    { id: uid("w1"), label: "I’m currently working on", name: "", link: "" }
  ]);
  const [workWithoutUrl, setWorkWithoutUrl] = useState<WorkRowWithoutUrl[]>(() => [
    { id: uid("wo1"), label: "I’m currently working on", name: "" }
  ]);

  /* Badges */
  const [badges, setBadges] = useState<Badge[]>(initialBadges);
  const [openColorModal, setOpenColorModal] = useState<boolean>(false);
  const [badgeEditingId, setBadgeEditingId] = useState<string | null>(null);
  const [colorPickerValue, setColorPickerValue] = useState("#000000");

  /* Preview */
  const [openPreview, setOpenPreview] = useState(false);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string>("");

  /* Helpers for work rows */
  function addWorkRowWithUrl() {
    setWorkWithUrl(prev => [...prev, { id: uid("w"), label: "", name: "", link: "" }]);
  }
  function addWorkRowWithoutUrl() {
    setWorkWithoutUrl(prev => [...prev, { id: uid("wo"), label: "", name: "" }]);
  }
  function removeWorkWithUrl(id: string) {
    setWorkWithUrl(prev => prev.filter(r => r.id !== id));
  }
  function removeWorkWithoutUrl(id: string) {
    setWorkWithoutUrl(prev => prev.filter(r => r.id !== id));
  }

  /* Badge handlers */
  function toggleBadge(id: string) {
    setBadges(prev => prev.map(b => (b.id === id ? { ...b, selected: !b.selected } : b)));
  }

  function openBadgeColorModal(id: string) {
    const b = badges.find(x => x.id === id);
    setBadgeEditingId(id);
    // try to extract color from URL hex fragment if available
    const hexMatch = b?.src.match(/-%23([0-9A-Fa-f]{6})/);
    setColorPickerValue(hexMatch ? `#${hexMatch[1]}` : "#000000");
    setOpenColorModal(true);
  }

  function applyBadgeColor() {
    if (!badgeEditingId) return;
    setBadges(prev =>
      prev.map(b => {
        if (b.id !== badgeEditingId) return b;
        // replace any hex segment -%23xxxxxx with new color
        const newHex = colorPickerValue.replace("#", "");
        if (b.src.match(/-%23[0-9A-Fa-f]{6}/)) {
          return { ...b, src: b.src.replace(/-%23[0-9A-Fa-f]{6}/, `-%23${newHex}`) };
        } else {
          // Append just before `.svg` if not found (best-effort)
          return { ...b, src: b.src.replace(/(\.svg.*|$)/, `-%23${newHex}$1`) };
        }
      })
    );
    setOpenColorModal(false);
    setBadgeEditingId(null);
  }

  /* Style modal save */
  function saveStyleFor(section: string, newStyle: StyleSection) {
    setStyles(prev => ({ ...prev, [section]: newStyle }));
    setOpenStyleModalFor(null);
  }

  /* Build preview HTML using state */
  function buildPreviewHtml() {
    const t = styles.title;
    const titleFont = t.font === "default" ? "inherit" : t.font;
    const titleHtml = `<h1 style="
      text-align:${t.align};
      color:${t.color};
      font-family:${titleFont};
      font-style:${t.style};
      font-weight:${t.style === "bold" ? 700 : 400};
    ">${escapeHtml(greeting)} ${escapeHtml(name)}</h1>`;

    const s = styles.subtitle;
    const subtitleFont = s.font === "default" ? "inherit" : s.font;
    const subtitleHtml = `<h3 style="
      text-align:${s.align};
      color:${s.color};
      font-family:${subtitleFont};
      font-style:${s.style};
      font-weight:${s.style === "bold" ? 700 : 400};
    ">${escapeHtml(subtitle)}</h3>`;

    const a = styles.about;
    const aboutFont = a.font === "default" ? "inherit" : a.font;
    const aboutHtml = `<h3 style="
      text-align:${a.align};
      color:${a.color};
      font-family:${aboutFont};
      font-style:${a.style};
      font-weight:${a.style === "bold" ? 700 : 400};
    ">${escapeHtml(about)}</h3>`;

    const w = styles.work;
    const workFont = w.font === "default" ? "inherit" : w.font;
    let workHtml = `<h2 style="
      text-align:${w.align};
      color:${w.color};
      font-family:${workFont};
      font-style:${w.style};
      font-weight:${w.style === "bold" ? 700 : 400};
    ">💼 Work</h2><ul style="text-align:${w.align};">`;

    // With URL rows
    workWithUrl.forEach(row => {
      if (!row.label) return;
      if (row.name && row.link) {
        workHtml += `<li><strong>${escapeHtml(row.label)}</strong> <a href="${escapeAttr(row.link)}" target="_blank">${escapeHtml(row.name)}</a></li>`;
      } else if (row.name) {
        workHtml += `<li><strong>${escapeHtml(row.label)}</strong> ${escapeHtml(row.name)}</li>`;
      } else if (row.link) {
        workHtml += `<li><strong>${escapeHtml(row.label)}</strong> <a href="${escapeAttr(row.link)}" target="_blank">${escapeAttr(row.link)}</a></li>`;
      }
    });

    // Without URL rows
    workWithoutUrl.forEach(row => {
      if (!row.label) return;
      if (row.name) {
        workHtml += `<li><strong>${escapeHtml(row.label)}</strong> ${escapeHtml(row.name)}</li>`;
      } else {
        workHtml += `<li><strong>${escapeHtml(row.label)}</strong></li>`;
      }
    });

    workHtml += "</ul>";

    // badges
    const selected = badges.filter(b => b.selected);
    let badgesHtml = `<h2 style="margin-top:20px;">🎯 Skills</h2><div style="display:flex;flex-wrap:wrap;gap:10px;">`;
    selected.forEach(b => {
      const link = b.link || "#";
      badgesHtml += `<a href="${escapeAttr(link)}" target="_blank"><img src="${escapeAttr(b.src)}" style="width:auto;height:30px;margin:5px;" /></a>`;
    });
    badgesHtml += "</div>";

    const combined = titleHtml + subtitleHtml + aboutHtml + workHtml + badgesHtml;
    return marked.parse(combined);
  }

  function showPreview() {
    const html = buildPreviewHtml();
    setPreviewHtml(html);
    setOpenPreview(true);
  }

  /* Utility: basic escaping for safety */
  function escapeHtml(s: string) {
    return (s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  function escapeAttr(s: string) {
    return (s || "").replace(/"/g, "&quot;");
  }

  /* When preview html changes, update previewRef content */
  useEffect(() => {
    if (previewRef.current) previewRef.current.innerHTML = previewHtml;
  }, [previewHtml]);

  /* Optionally, close modals on Esc */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenStyleModalFor(null);
        setOpenColorModal(false);
        setOpenPreview(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  /* ---- Render ---- */
  return (
    <div className="gh-dark min-h-screen p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">GitHub README Generator — Full</h1>
            <p className="text-sm text-gray-400 mt-1">
              Alignment control for every section. Use <span className="font-medium text-white">Preview README</span>.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg"
              onClick={showPreview}
            >
              Preview README
            </button>

            <button
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
              onClick={() => {
                navigator.clipboard?.writeText(previewHtml).catch(() => { });
                // quick inline: copy the generated markdown/HTML preview (client-side)
                alert("Preview HTML copied to clipboard (HTML).");
              }}
            >
              Copy Markdown (HTML)
            </button>

            <button
              className="bg-black text-white px-4 py-2 rounded-lg"
              onClick={() => {
                // Download README.md (basic HTML -> markdown conversion not implemented here)
                const md = previewHtml; // using HTML preview — you can replace with real markdown generator
                const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "README.md";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Download README.md
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Title */}
            <div className="section-block">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full">
                  <h2 className="text-lg font-semibold mb-2">Title</h2>

                  <div className="grid grid-cols-2 gap-4 w-full">
                    <input
                      id="greeting"
                      placeholder="Hi 👋, I'm"
                      value={greeting}
                      onChange={e => setGreeting(e.target.value)}
                      className="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base"
                    />
                    <input
                      id="name"
                      placeholder="Name"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base"
                    />
                  </div>
                </div>

                <button
                  data-section="title"
                  className="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit"
                  onClick={() => setOpenStyleModalFor("title")}
                >
                  Style
                </button>
              </div>
            </div>

            {/* Subtitle */}
            <div className="section-block">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full">
                  <h2 className="text-lg font-semibold mb-2">Subtitle</h2>

                  <input
                    id="subtitle"
                    value={subtitle}
                    onChange={e => setSubtitle(e.target.value)}
                    className="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base"
                  />
                </div>

                <button
                  data-section="subtitle"
                  className="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit"
                  onClick={() => setOpenStyleModalFor("subtitle")}
                >
                  Style
                </button>
              </div>
            </div>

            {/* About */}
            <div className="section-block">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full">
                  <h2 className="text-lg font-semibold mb-2">About</h2>

                  <input
                    id="about"
                    value={about}
                    onChange={e => setAbout(e.target.value)}
                    className="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base"
                  />
                </div>

                <button
                  data-section="about"
                  className="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit"
                  onClick={() => setOpenStyleModalFor("about")}
                >
                  Style
                </button>
              </div>
            </div>

            {/* Work (with url) */}
            <div className="section-block">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full">
                  <h2 className="text-lg font-semibold mb-2">Work (with URL)</h2>

                  <div id="work-container-with-url" className="space-y-3">
                    {workWithUrl.map(row => (
                      <div key={row.id} className="flex flex-col md:flex-row gap-2 work-row items-center">
                        <input
                          placeholder="Label"
                          value={row.label ?? ""}
                          onChange={e =>
                            setWorkWithUrl(prev => prev.map(r => (r.id === row.id ? { ...r, label: e.target.value } : r)))
                          }
                          className="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label"
                        />
                        <input
                          placeholder="Project Name"
                          value={row.name ?? ""}
                          onChange={e =>
                            setWorkWithUrl(prev => prev.map(r => (r.id === row.id ? { ...r, name: e.target.value } : r)))
                          }
                          className="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name"
                        />
                        <input
                          placeholder="Project Link"
                          value={row.link ?? ""}
                          onChange={e =>
                            setWorkWithUrl(prev => prev.map(r => (r.id === row.id ? { ...r, link: e.target.value } : r)))
                          }
                          className="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link"
                        />
                        <button
                          className="remove-work bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg"
                          onClick={() => removeWorkWithUrl(row.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button id="addWorkRow-with-url" className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded-lg" onClick={addWorkRowWithUrl}>
                      + New Row
                    </button>
                  </div>
                </div>

                <button data-section="work" className="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit" onClick={() => setOpenStyleModalFor("work")}>
                  Style
                </button>
              </div>
            </div>

            {/* Work (without url) */}
            <div className="section-block">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full">
                  <h2 className="text-lg font-semibold mb-2">Work (without URL)</h2>

                  <div id="work-container-without-url" className="space-y-3">
                    {workWithoutUrl.map(row => (
                      <div key={row.id} className="flex flex-col md:flex-row gap-2 work-row items-center">
                        <input
                          placeholder="Label"
                          value={row.label ?? ""}
                          onChange={e =>
                            setWorkWithoutUrl(prev => prev.map(r => (r.id === row.id ? { ...r, label: e.target.value } : r)))
                          }
                          className="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label"
                        />
                        <input
                          placeholder="Project Name"
                          value={row.name ?? ""}
                          onChange={e =>
                            setWorkWithoutUrl(prev => prev.map(r => (r.id === row.id ? { ...r, name: e.target.value } : r)))
                          }
                          className="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name"
                        />
                        <button
                          className="remove-work bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg"
                          onClick={() => removeWorkWithoutUrl(row.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button id="addWorkRow-without-url" className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded-lg" onClick={addWorkRowWithoutUrl}>
                      + New Row
                    </button>
                  </div>
                </div>
                <div />
              </div>
            </div>
          </div>

          {/* Right column: Skills */}
          <div className="space-y-6">
            <div className="section-block">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full">
                  <h2 className="text-lg font-semibold mb-2">Skills</h2>
                  <h5 className="text-lg font-semibold mb-2">Programming Languages</h5>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {badges.map(b => (
                      <div key={b.id} className="flex items-center gap-3 p-3 rounded relative">
                        <input
                          type="checkbox"
                          className="w-5 h-5 peer cursor-pointer badge-check z-20"
                          checked={b.selected}
                          onChange={() => toggleBadge(b.id)}
                        />

                        <button
                          className="absolute top-1 right-1 text-gray-700 hover:text-black text-xl z-30 p-1"
                          onClick={() => openBadgeColorModal(b.id)}
                          aria-label="badge-settings"
                        >
                          ⚙️
                        </button>

                        <button
                          type="button"
                          className="group relative rounded inline-block"
                          onClick={() => toggleBadge(b.id)}
                        >
                          <img
                            src={b.src}
                            alt={b.id}
                            className="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50"
                            style={{ maxWidth: 150 }}
                          />

                          <div className={`absolute inset-0 ${b.selected ? "flex" : "hidden"} items-center justify-center bg-black/40 rounded`}>
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Style Modal */}
      {openStyleModalFor && (
        <StyleModal
          initial={styles[openStyleModalFor] ?? styles["title"]}
          onClose={() => setOpenStyleModalFor(null)}
          onSave={(s) => saveStyleFor(openStyleModalFor, s)}
        />
      )}

      {/* Color modal */}
      {openColorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-[#0d1117] border border-[#30363d] p-6 rounded-lg w-96">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Select Badge Color</h2>
              <button className="text-white text-xl" onClick={() => setOpenColorModal(false)}>
                &times;
              </button>
            </div>

            <div className="mt-4 modal-scroll space-y-5">
              <input value={colorPickerValue} onChange={e => setColorPickerValue(e.target.value)} type="color" className="w-full h-10 mb-4 cursor-pointer" />
              <div id="previewBadge" className="text-center mb-4">
                <img src={badges.find(b => b.id === badgeEditingId)?.src} className="mx-auto" alt="preview" />
              </div>
              <button onClick={applyBadgeColor} className="bg-blue-600 text-white px-4 py-2 rounded w-full">Apply</button>
              <button onClick={() => setOpenColorModal(false)} className="mt-2 text-center w-full text-gray-600">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {openPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50" onClick={() => setOpenPreview(false)}>
          <div className="bg-[#0d1117] border border-[#30363d] p-6 rounded-lg w-[90%] max-w-[900px] max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">README Preview</h2>
              <button id="closePreviewModal" className="text-white text-xl" onClick={() => setOpenPreview(false)}>&times;</button>
            </div>

            <div ref={previewRef} id="previewContent" className="markdown-body mt-4 p-4 bg-[#0d1117] border border-[#30363d] rounded" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- StyleModal component ---- */
function StyleModal({ initial, onSave, onClose }: { initial: StyleSection; onSave: (s: StyleSection) => void; onClose: () => void }) {
  const [align, setAlign] = useState<"left" | "center" | "right">(initial.align);
  const [color, setColor] = useState(initial.color);
  const [font, setFont] = useState(initial.font);
  const [style, setStyle] = useState<"normal" | "bold" | "italic">(initial.style);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-40">
      <div className="bg-[#0d1117] border border-[#30363d] p-6 rounded-lg w-96">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Select Style</h2>
          <button className="text-white text-xl" onClick={onClose}>&times;</button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="text-sm text-gray-300 font-medium">Alignment</label>
            <select value={align} onChange={(e) => setAlign(e.target.value as any)} className="w-full bg-[#1b2330] border border-[#30363d] p-2 rounded text-white mt-1">
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-300 font-medium">Text Color</label>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-full h-10 bg-transparent border border-[#30363d] rounded mt-1 cursor-pointer" />
          </div>

          <div>
            <label className="text-sm text-gray-300 font-medium">Font</label>
            <select value={font} onChange={(e) => setFont(e.target.value)} className="w-full bg-[#1b2330] border border-[#30363d] p-2 rounded text-white mt-1">
              <option value="default">Default</option>
              <option value="Poppins">Poppins</option>
              <option value="Roboto">Roboto</option>
              <option value="Fira Code">Fira Code</option>
              <option value="Montserrat">Montserrat</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-300 font-medium">Font Style</label>
            <select value={style} onChange={(e) => setStyle(e.target.value as any)} className="w-full bg-[#1b2330] border border-[#30363d] p-2 rounded text-white mt-1">
              <option value="normal">Normal</option>
              <option value="bold">Bold</option>
              <option value="italic">Italic</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button onClick={() => onSave({ align, color, font, style })} className="bg-green-600 px-4 py-2 rounded text-white">Save</button>
            <button onClick={onClose} className="bg-gray-600 px-4 py-2 rounded text-white">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
// ========================================================================================================================


// <!DOCTYPE html>
// <html lang="en">

// <head>
//   <meta charset="utf-8" />
//   <title>README Generator — Full (Alignment per section)</title>

//   <!-- Tailwind CDN -->
//   <script src="https://cdn.tailwindcss.com"></script>

//   <!-- Sortable -->
//   <script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.0/Sortable.min.js"></script>

//   <!-- Marked -->
//   <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>

//   <!-- GitHub markdown CSS -->
//   <link rel="stylesheet"
//     href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.2.0/github-markdown.min.css" />

//   <style>
//     :root {
//       --gh-dark-bg: #0d1117;
//       --gh-dark-panel: #0e1114;
//       --gh-muted: #8b949e;
//       --gh-accent: #58a6ff;
//       --gh-border: #21262d;
//     }

//     .gh-dark {
//       background: var(--gh-dark-bg);
//       color: #c9d1d9;
//     }

//     .section-block {
//       border: 1px solid #21262d;
//       background: #071122;
//       padding: 16px;
//       border-radius: 10px;
//     }
//   </style>

// </head>

// <body class="gh-dark min-h-screen">
//   <div class="max-w-7xl mx-auto p-8 space-y-6">

//     <!-- Header -->
//     <div class="flex items-center justify-between mb-2">
//       <div>
//         <h1 class="text-3xl font-semibold">GitHub README Generator — Full</h1>
//         <p class="text-sm text-gray-400 mt-1">
//           Alignment control for every section. Use
//           <span class="font-medium text-white">Preview README</span>.
//         </p>
//       </div>

//       <div class="flex items-center gap-2">
//         <button class="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg">
//           Preview README
//         </button>

//         <button class="bg-blue-600 text-white px-4 py-2 rounded-lg">
//           Copy Markdown
//         </button>

//         <button class="bg-black text-white px-4 py-2 rounded-lg">
//           Download README.md
//         </button>
//       </div>
//     </div>


//     <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
//       <div class="lg:col-span-8 space-y-6">

//         <!-- ⭐ TITLE SECTION -->
//         <div class="section-block">
//           <div class="flex items-start justify-between gap-4">
//             <div class="w-full">
//               <h2 class="text-lg font-semibold mb-2">Title</h2>

//               <div class="grid grid-cols-2 gap-4 w-full">
//                 <input id="greating" placeholder="Hi 👋, I'm" value="Hi 👋, I'm"
//                   class="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base" />

//                 <input id="name" placeholder="Name" value="Sohan Maali"
//                   class="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base" />
//               </div>
//             </div>

//             <button data-section="title"
//               class="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit">
//               Style
//             </button>
//           </div>
//         </div>


//         <!-- ⭐ SUBTITLE SECTION (NEW) -->
//         <div class="section-block">
//           <div class="flex items-start justify-between gap-4">
//             <div class="w-full">
//               <h2 class="text-lg font-semibold mb-2">Subtitle</h2>

//               <input id="subtitle" value="A passionate frontend developer from India"
//                 class="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base" />
//             </div>

//             <button data-section="subtitle"
//               class="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit">
//               Style
//             </button>
//           </div>
//         </div>

//         <!-- ⭐ About SECTION (NEW) -->
//         <div class="section-block">
//           <div class="flex items-start justify-between gap-4">
//             <div class="w-full">
//               <h2 class="text-lg font-semibold mb-2">About</h2>

//               <input id="about"
//                 value="🌱 I’m Full Stack Developer specializing in ReactJS, NextJS, NestJS, Dotnet and MongoDB/MySQL. Passionate about building scalable applications and interactive UIs with Core UI, Tailwind CSS, and Redux."
//                 class="w-full bg-transparent border-b border-[#2d333b] outline-none py-3 text-white text-base" />
//             </div>

//             <button data-section="about"
//               class="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit">
//               Style
//             </button>
//           </div>
//         </div>

//         <!-- ⭐ WORK SECTION -->
//         <div class="section-block">
//           <div class="flex items-start justify-between gap-4">
//             <div class="w-full">
//               <h2 class="text-lg font-semibold mb-2">Work</h2>

//               <div id="work-container-with-url" class="space-y-3">
//                 <!-- Example initial row (optional) -->
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="I’m currently working on"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>

//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="👯 I’m looking to collaborate on"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />

//                 </div>

//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="🤝 I’m looking for help with"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>

//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="🔭 I’m currently working on"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="I’m currently working in "
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="👨‍💻 All of my projects are available at "
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="📫 How to reach me"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="📄 Know about my experiences"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="📝 I regularly write articles on"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                   <input placeholder="Project Link"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-link" />
//                 </div>
//               </div>

//               <div class="flex gap-2 mt-4">
//                 <button id="addWorkRow-with-url" class="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded-lg">+
//                   New
//                   Row</button>
//                 <button id="addWorkLabel-with-url"
//                   class="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg">+
//                   Label</button>
//                 <button id="addWorkName-with-url"
//                   class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg">+
//                   Project
//                   Name</button>
//                 <button id="addWorkURL-with-url"
//                   class="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg">+
//                   URL</button>
//               </div>
//               <!-- =================WIthOutUrl================ -->
//               <div id="work-container-without-url" class="space-y-3 mt-5">
//                 <!-- Example initial row (optional) -->
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="I’m currently working on"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="👀 I’m interested in "
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="👯 I’m looking to "
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="💬 Ask me about "
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                 </div>
//                 <div class="flex flex-col md:flex-row gap-2 work-row">
//                   <input placeholder="Label" value="⚡ Fun fact"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-label" />
//                   <input placeholder="Project Name"
//                     class="w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base work-name" />
//                 </div>
//               </div>
//               <div class="flex gap-2 mt-4">
//                 <button id="addWorkRow-without-url"
//                   class="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded-lg">+
//                   New
//                   Row</button>
//                 <button id="addWorkLabel-without-url"
//                   class="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg">+
//                   Label</button>
//                 <button id="addWorkName-without-url"
//                   class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg">+
//                   Project
//                   Name</button>
//               </div>
//             </div>

//             <button data-section="work"
//               class="style-btn bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg h-fit">
//               Style
//             </button>
//           </div>
//         </div>


//         <div class="section-block">
//           <div class="flex items-start justify-between gap-4">
//             <div class="w-full">
//               <h2 class="text-lg font-semibold mb-2">Skills</h2>
//               <h5 class="text-lg font-semibold mb-2">Programming Languages</h5>

//               <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">

//                 <!-- ITEM -->
//                 <div class="flex items-center gap-3 p-3 rounded relative">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check z-20" />

//                   <!-- Settings Icon (NOW VISIBLE) -->
//                   <button class="absolute top-1 right-1 text-gray-700 hover:text-black text-xl z-30 p-1"
//                     onclick="openColorModal(this)"
//                     data-badge="https://img.shields.io/badge/C%20Language-%2300599C.svg?logo=c&logoColor=white">
//                     ⚙️
//                   </button>

//                   <!-- Badge -->
//                   <button type="button" class="group relative rounded inline-block"
//                     onclick="this.previousElementSibling.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/C%20Language-%2300599C.svg?logo=c&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Check Overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/C++-%2300599C.svg?logo=c%2B%2B&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/C%23-%23239120.svg?logo=csharp&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Go-%2300ADD8.svg?logo=go&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Java-%23ED8B00.svg?logo=java&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/JavaScript-%23F7DF1E.svg?logo=javascript&logoColor=black"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/TypeScript-%23007ACC.svg?logo=typescript&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/PHP-%23777BB4.svg?logo=php&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Python-%233776AB.svg?logo=python&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Rust-%23000000.svg?logo=rust&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Kotlin-%237F52FF.svg?logo=kotlin&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Swift-%23FA7343.svg?logo=swift&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Dart-%230175C2.svg?logo=dart&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Ruby-%23CC342D.svg?logo=ruby&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/R-%23276DC3.svg?logo=r&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Scala-%23DC322F.svg?logo=scala&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Perl-%23275A8C.svg?logo=perl&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Haskell-%235D4F85.svg?logo=haskell&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Elixir-%234B275F.svg?logo=elixir&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Lua-%232C2D72.svg?logo=lua&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Clojure-%235881C1.svg?logo=clojure&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Objective--C-%23183A62.svg?logo=apple&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/MATLAB-%23FF6F00.svg?logo=mathworks&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Fortran-%23734F96.svg?logo=fortran&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/Shell_Script-%23121011.svg?logo=gnu-bash&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/PowerShell-%235391FE.svg?logo=powershell&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <div class="flex items-center gap-3 p-3 rounded">

//                   <!-- Checkbox -->
//                   <input type="checkbox" class="w-5 h-5 peer cursor-pointer badge-check" />

//                   <!-- Only badge clickable -->
//                   <button type="button" class="group relative rounded overflow-hidden inline-block"
//                     onclick="this.previousElementSibling.click()">

//                     <img src="https://img.shields.io/badge/R-%23276DC3.svg?logo=r&logoColor=white"
//                       class="w-full h-auto transition duration-200 skill-badge-img group-hover:scale-105 pointer-events-none peer-checked:opacity-50" />

//                     <!-- Checkmark overlay -->
//                     <div
//                       class="absolute inset-0 hidden peer-checked:flex items-center justify-center bg-black/40 rounded">
//                       <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="3"
//                         viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                       </svg>
//                     </div>

//                   </button>
//                 </div>

//                 <!-- COPY SAME BLOCK FOR OTHER BADGES -->

//               </div>


//             </div>
//           </div>
//         </div>


//       </div>
//     </div>
//   </div>

//   <!-- ⭐ UNIVERSAL STYLE MODAL -->
//   <div id="styleModal" class="hidden fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center">
//     <div class="bg-[#0d1117] border border-[#30363d] p-6 rounded-lg w-96">
//       <div class="flex justify-between items-center">
//         <h2 class="text-xl font-semibold">Select Style</h2>
//         <button id="closeStyleModal" class="text-white text-xl">&times;</button>
//       </div>

//       <div class="mt-4 modal-scroll space-y-5">

//         <!-- Alignment -->
//         <div>
//           <label class="text-sm text-gray-300 font-medium">Alignment</label>
//           <select id="modalAlignment" class="w-full bg-[#1b2330] border border-[#30363d] p-2 rounded text-white mt-1">
//             <option value="left">Left</option>
//             <option value="center">Center</option>
//             <option value="right">Right</option>
//           </select>
//         </div>

//         <!-- Text Color -->
//         <div>
//           <label class="text-sm text-gray-300 font-medium">Text Color</label>
//           <input type="color" id="modalColor"
//             class="w-full h-10 bg-transparent border border-[#30363d] rounded mt-1 cursor-pointer" />
//         </div>

//         <!-- Font -->
//         <div>
//           <label class="text-sm text-gray-300 font-medium">Font</label>
//           <select id="modalFont" class="w-full bg-[#1b2330] border border-[#30363d] p-2 rounded text-white mt-1">
//             <option value="default">Default</option>
//             <option value="Poppins">Poppins</option>
//             <option value="Roboto">Roboto</option>
//             <option value="Fira Code">Fira Code</option>
//             <option value="Montserrat">Montserrat</option>
//           </select>
//         </div>

//         <!-- Style -->
//         <div>
//           <label class="text-sm text-gray-300 font-medium">Font Style</label>
//           <select id="modalFontStyle" class="w-full bg-[#1b2330] border border-[#30363d] p-2 rounded text-white mt-1">
//             <option value="normal">Normal</option>
//             <option value="bold">Bold</option>
//             <option value="italic">Italic</option>
//           </select>
//         </div>

//       </div>
//     </div>
//   </div>

//   <!-- ===================== MODAL ===================== -->
//   <div id="colorModal" class="hidden fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center">

//     <div class="bg-[#0d1117] border border-[#30363d] p-6 rounded-lg w-96">
//       <div class="flex justify-between items-center">
//         <h2 class="text-xl font-semibold">Select Style</h2>
//         <button id="closeStyleModal" class="text-white text-xl">&times;</button>
//       </div>

//       <div class="mt-4 modal-scroll space-y-5">

//         <h3 class="text-lg font-semibold mb-3">Select Badge Color</h3>

//         <input id="colorInput" type="color" class="w-full h-10 mb-4 cursor-pointer" />

//         <div id="previewBadge" class="text-center mb-4"></div>

//         <button onclick="applyBadgeColor()" class="bg-blue-600 text-white px-4 py-2 rounded w-full">Apply</button>

//         <button onclick="closeColorModal()" class="mt-2 text-center w-full text-gray-600">Cancel</button>

//       </div>
//     </div>
//   </div>

//   <!-- ⭐ PREVIEW MODAL -->
//   <div id="previewModal" class="hidden fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center">
//     <div class="bg-[#0d1117] border border-[#30363d] p-6 rounded-lg w-[700px] max-h-[80vh] overflow-y-auto">
//       <div class="flex justify-between items-center">
//         <h2 class="text-xl font-semibold">README Preview</h2>
//         <button id="closePreviewModal" class="text-white text-xl">&times;</button>
//       </div>

//       <div id="previewContent" class="markdown-body mt-4 p-4 bg-[#0d1117] border border-[#30363d] rounded"></div>
//     </div>
//   </div>

//   <!-- WORK ADD SCRIPT -->
//   <script>
//     // Containers
//     const containers = {
//       withUrl: document.getElementById("work-container-with-url"),
//       withoutUrl: document.getElementById("work-container-without-url")
//     };

//     // Track current row separately
//     let currentRow = {
//       withUrl: null,
//       withoutUrl: null
//     };

//     // Max allowed inputs
//     const maxInputs = {
//       withUrl: 3,
//       withoutUrl: 2
//     };

//     // Input order
//     const inputOrder = {
//       withUrl: ["label", "name", "url"],
//       withoutUrl: ["label", "name"]
//     };

//     // Create Input
//     function createInput(type) {
//       const input = document.createElement("input");
//       input.className =
//         "w-full bg-transparent border-b border-[#2d333b] outline-none py-2 text-white text-base";

//       const placeholders = {
//         label: "Label",
//         name: "Project Name",
//         url: "Project Link"
//       };

//       input.placeholder = placeholders[type];
//       input.dataset.type = type;
//       return input;
//     }

//     // Create Row
//     function createNewRow(section) {
//       const row = document.createElement("div");
//       row.className = "flex flex-col md:flex-row gap-2 work-row";

//       const removeBtn = document.createElement("button");
//       removeBtn.className =
//         "remove-work bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg h-fit";
//       removeBtn.textContent = "Remove";
//       removeBtn.addEventListener("click", () => row.remove());

//       row.appendChild(removeBtn);

//       containers[section].appendChild(row);
//       currentRow[section] = row;

//       return row;
//     }

//     // Add input with restrictions + correct order
//     function addInput(section, type) {
//       let row = currentRow[section];

//       if (!row) row = createNewRow(section);

//       // Count existing inputs (ignore remove button)
//       const inputs = [...row.querySelectorAll("input")];

//       // Prevent more than max allowed
//       if (inputs.length >= maxInputs[section]) {
//         alert("This row already has all required fields.");
//         return;
//       }

//       // Prevent adding duplicate input-types in same row
//       const existingTypes = inputs.map((i) => i.dataset.type);
//       if (existingTypes.includes(type)) {
//         alert(`${type} already exists in this row.`);
//         return;
//       }

//       // Create input
//       const newInput = createInput(type);

//       // Insert in correct order:
//       const typesInRow = inputs.map((i) => i.dataset.type);
//       const correctOrder = inputOrder[section];

//       // Find correct index by order
//       let insertIndex = correctOrder.indexOf(type);

//       // Find the next available input before remove button
//       const removeBtn = row.querySelector(".remove-work");

//       // Insert at correct place
//       let placed = false;
//       const children = [...row.children];

//       children.forEach((child) => {
//         if (child.tagName === "INPUT") {
//           let childTypeIndex = correctOrder.indexOf(child.dataset.type);
//           if (!placed && childTypeIndex > insertIndex) {
//             row.insertBefore(newInput, child);
//             placed = true;
//           }
//         }
//       });

//       if (!placed) {
//         row.insertBefore(newInput, removeBtn);
//       }
//     }

//     /* ======================
//             EVENTS
//     ====================== */

//     // New Row
//     document.getElementById("addWorkRow-with-url")
//       .addEventListener("click", () => createNewRow("withUrl"));

//     document.getElementById("addWorkRow-without-url")
//       .addEventListener("click", () => createNewRow("withoutUrl"));

//     // Label
//     document.getElementById("addWorkLabel-with-url")
//       .addEventListener("click", () => addInput("withUrl", "label"));

//     document.getElementById("addWorkLabel-without-url")
//       .addEventListener("click", () => addInput("withoutUrl", "label"));

//     // Name
//     document.getElementById("addWorkName-with-url")
//       .addEventListener("click", () => addInput("withUrl", "name"));

//     document.getElementById("addWorkName-without-url")
//       .addEventListener("click", () => addInput("withoutUrl", "name"));

//     // URL
//     document.getElementById("addWorkURL-with-url")
//       .addEventListener("click", () => addInput("withUrl", "url"));

//     // Add remove listener for existing rows
//     document.querySelectorAll(".remove-work").forEach((btn) => {
//       btn.addEventListener("click", (e) => e.target.parentElement.remove());
//     });
//   </script>


//   <script>
//     let currentSection = "";

//     // ⭐ Store styles separately
//     let styles = {
//       title: { align: "left", color: "#ffffff", font: "default", style: "normal" },
//       subtitle: { align: "left", color: "#ffffff", font: "default", style: "normal" },
//       about: { align: "left", color: "#ffffff", font: "default", style: "normal" },
//       work: { align: "left", color: "#ffffff", font: "default", style: "normal" },
//       skills: { color: "#ffffff" }
//     };

//     // ⭐ OPEN STYLE MODAL
//     document.querySelectorAll(".style-btn").forEach((btn) => {
//       btn.onclick = () => {
//         currentSection = btn.dataset.section;

//         // Load saved style into modal
//         document.getElementById("modalAlignment").value = styles[currentSection].align;
//         document.getElementById("modalColor").value = styles[currentSection].color;
//         document.getElementById("modalFont").value = styles[currentSection].font;
//         document.getElementById("modalFontStyle").value = styles[currentSection].style;

//         document.getElementById("styleModal").classList.remove("hidden");
//       };
//     });

//     // ⭐ SAVE STYLES WHEN MODAL CLOSES
//     function saveStyles() {
//       if (!currentSection) return;

//       styles[currentSection].align = document.getElementById("modalAlignment").value;
//       styles[currentSection].color = document.getElementById("modalColor").value || "#ffffff";
//       styles[currentSection].font = document.getElementById("modalFont").value;
//       styles[currentSection].style = document.getElementById("modalFontStyle").value;
//     }

//     document.getElementById("closeStyleModal").onclick = () => {
//       saveStyles();
//       document.getElementById("styleModal").classList.add("hidden");
//     };

//     document.getElementById("styleModal").onclick = (e) => {
//       if (e.target.id === "styleModal") {
//         saveStyles();
//         document.getElementById("styleModal").classList.add("hidden");
//       }
//     };


//     // ⭐ PREVIEW BUTTON ALWAYS SHOWS PREVIEW (even if no styles changed)
//     document.querySelector("button.bg-green-600").onclick = () => {
//       showPreview();
//       document.getElementById("previewModal").classList.remove("hidden");
//     };

//     document.getElementById("closePreviewModal").onclick = () => {
//       document.getElementById("previewModal").classList.add("hidden");
//     };

//     document.getElementById("previewModal").onclick = (e) => {
//       if (e.target.id === "previewModal") {
//         document.getElementById("previewModal").classList.add("hidden");
//       }
//     };


//     // ⭐ PREVIEW FUNCTION
//     function showPreview() {
//       // Input values
//       const greet = document.getElementById("greating").value;
//       const name = document.getElementById("name").value;
//       const subtitle = document.getElementById("subtitle").value;
//       const about = document.getElementById("about").value;
//       // const work = document.getElementById("work").value;

//       // TITLE Style
//       const t = styles.title;
//       const tFont = t.font === "default" ? "inherit" : t.font;

//       const titleHTML = `
// <h1 style="
//   text-align:${t.align};
//   color:${t.color};
//   font-family:${tFont};
//   font-style:${t.style};
//   font-weight:${t.style === "bold" ? "700" : "400"};
// ">
// ${greet} ${name}
// </h1>`;

//       // SUBTITLE Style
//       const s = styles.subtitle;
//       const sFont = s.font === "default" ? "inherit" : s.font;

//       const subtitleHTML = `
// <h3 style="
//   text-align:${s.align};
//   color:${s.color};
//   font-family:${sFont};
//   font-style:${s.style};
//   font-weight:${s.style === "bold" ? "700" : "400"};
// ">
// ${subtitle}
// </h3>`;

//       // About Style
//       const a = styles.about;
//       const aFont = a.font === "default" ? "inherit" : a.font;

//       const aboutHTML = `
// <h3 style="
//   text-align:${a.align};
//   color:${a.color};
//   font-family:${aFont};
//   font-style:${a.style};
//   font-weight:${a.style === "bold" ? "700" : "400"};
// ">
// ${about}
// </h3>`;

//       // ⭐ WORK STYLE
//       const w = styles.work;
//       const wFont = w.font === "default" ? "inherit" : w.font;

//       let workHTML = `
// <h2 style="
//   text-align:${w.align};
//   color:${w.color};
//   font-family:${wFont};
//   font-style:${w.style};
//   font-weight:${w.style === "bold" ? "700" : "400"};
// ">
// 💼 Work
// </h2>
// <ul style="
//   text-align:${w.align};
//   color:${w.color};
//   font-family:${wFont};
//   font-style:${w.style};
//   font-weight:${w.style === "bold" ? "700" : "400"};
// ">
// `;

//       const workRows = document.querySelectorAll(".work-row");

//       workRows.forEach(row => {
//         const label = row.querySelector(".work-label")?.value || "";
//         const pname = row.querySelector(".work-name")?.value || "";
//         const plink = row.querySelector(".work-link")?.value || "";

//         if (!label) return;

//         let rowText = "";

//         if (pname && plink) {
//           rowText = `<li><strong>${label}</strong> <a href="${plink}" target="_blank">${pname}</a></li>`;
//         } else if (pname) {
//           rowText = `<li><strong>${label}</strong> ${pname}</li>`;
//         } else if (plink) {
//           rowText = `<li><strong>${label}</strong> <a href="${plink}" target="_blank">${plink}</a></li>`;
//         }

//         workHTML += rowText;
//       });

//       workHTML += `</ul>`;

//       // ⭐ Collect selected badges
//       let selectedBadges = [];

//       document.querySelectorAll(".skill-item").forEach(item => {
//         const checkbox = item.querySelector("input[type='checkbox']");
//         const badgeImg = item.querySelector("img");
//         const badgeLink = item.querySelector("a")?.href || "#";

//         if (checkbox.checked) {
//           selectedBadges.push(
//             `<a href="${badgeLink}" target="_blank">
//         <img src="${badgeImg.src}" style="width:auto;height:30px;margin:5px;" />
//       </a>`
//           );
//         }
//       });

//       // ⭐ Convert to HTML section
//       const badgesHTML = `
// <h2 style="margin-top:20px;">🎯 Skills</h2>
// <div style="display:flex;flex-wrap:wrap;gap:10px;">
//   ${selectedBadges.join("")}
// </div>
// `;



//       // Combine all
//       previewContent.innerHTML = marked.parse(
//         titleHTML + subtitleHTML + aboutHTML + workHTML + badgesHTML
//       );
//       // document.getElementById("previewContent").innerHTML =
//       //   titleHTML + subtitleHTML + aboutHTML + workHTML + `<div style="margin-top:20px">${selectedBadgesHTML}</div>`;

//       // document.getElementById("previewContent").innerHTML =
//       //   titleHTML + subtitleHTML + aboutHTML + workHTML + badgesHTML;

//     }
//   </script>

//   <script>
//     let selectedBadgeImg = null;
//     let originalBadgeURL = "";

//     function openColorModal(button) {
//       selectedBadgeImg = button.parentElement.querySelector("img");
//       originalBadgeURL = selectedBadgeImg.src;  // 💥 FIXED — get image URL directly

//       document.getElementById("colorModal").classList.remove("hidden");

//       document.getElementById("previewBadge").innerHTML =
//         `<img src="${originalBadgeURL}" class="mx-auto" />`;
//     }


//     function closeColorModal() {
//       document.getElementById("colorModal").classList.add("hidden");
//     }

//     function applyBadgeColor() {
//       let hex = document.getElementById("colorInput").value.replace("#", "");

//       // Replace the old color with new color
//       let newURL = originalBadgeURL.replace(/-%23[0-9A-Fa-f]{6}/,
//         `-%23${hex}`);

//       selectedBadgeImg.src = newURL;

//       closeColorModal();
//     }
//   </script>

// </body>

// </html>