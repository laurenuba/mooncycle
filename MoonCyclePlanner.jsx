import { useState, useEffect } from "react";

// ─────────────────────────────────────────────
//  CONSTANTS
// ─────────────────────────────────────────────
const MOON_PHASES = [
  { name: "New Moon",        emoji: "🌑", energyWord: "Intentions",  energyScore: 2, description: "Set intentions & plant seeds of what you wish to grow. A fresh slate.", range: [0, 1.84] },
  { name: "Waxing Crescent", emoji: "🌒", energyWord: "Momentum",    energyScore: 3, description: "Take your first concrete steps. Momentum is building beneath the surface.", range: [1.84, 7.38] },
  { name: "First Quarter",   emoji: "🌓", energyWord: "Action",      energyScore: 4, description: "Push through challenges — decisive action and bold choices are favored.", range: [7.38, 11.07] },
  { name: "Waxing Gibbous",  emoji: "🌔", energyWord: "Refinement",  energyScore: 4, description: "Refine, adjust, and prepare — peak manifestation is almost here.", range: [11.07, 14.76] },
  { name: "Full Moon",       emoji: "🌕", energyWord: "Culmination", energyScore: 5, description: "Peak lunar energy. Celebrate, illuminate, and release what no longer serves.", range: [14.76, 16.60] },
  { name: "Waning Gibbous",  emoji: "🌖", energyWord: "Gratitude",   energyScore: 4, description: "Share, teach, and express gratitude. Harvest the fruits of recent efforts.", range: [16.60, 22.14] },
  { name: "Last Quarter",    emoji: "🌗", energyWord: "Release",     energyScore: 3, description: "Let go of what no longer serves. Clear old patterns to make room for new.", range: [22.14, 25.83] },
  { name: "Waning Crescent", emoji: "🌘", energyWord: "Rest",        energyScore: 2, description: "Surrender and restore. This is the sacred pause before renewal begins.", range: [25.83, 29.53] },
];

const DEFAULT_PHASE_NAMES = {
  menstrual:  "Menstrual",
  follicular: "Follicular",
  ovulatory:  "Ovulatory",
  luteal:     "Luteal",
};

const CYCLE_PHASES = {
  menstrual:  { defaultName: "Menstrual",  color: "#e8a0bf", emoji: "🌸", energyScore: 2, days: [1, 5] },
  follicular: { defaultName: "Follicular", color: "#a0c4ff", emoji: "🌱", energyScore: 4, days: [6, 13] },
  ovulatory:  { defaultName: "Ovulatory",  color: "#ffd700", emoji: "✨", energyScore: 5, days: [14, 17] },
  luteal:     { defaultName: "Luteal",     color: "#c9a0dc", emoji: "🍂", energyScore: 3, days: [18, 28] },
};

const RECOMMENDATIONS = {
  menstrual: {
    affirmation: "Honor your need for rest and reflection. Your body is doing powerful work.",
    hormones: [
      "Estrogen & progesterone are at their lowest — rest is genuinely productive",
      "Iron intake is especially important now to replenish what's lost",
      "Stay warm, hydrated, and compassionate with yourself",
    ],
    activities:    ["Gentle yoga or yin", "Slow walks in nature", "Meditation & breathwork", "Journaling & reflection", "Restorative rest"],
    foods:         ["Iron-rich foods (spinach, lentils, beef)", "Dark chocolate (magnesium)", "Ginger or raspberry leaf tea", "Warm nourishing soups", "Omega-3 rich salmon"],
    socialEnergy:  "Low — protect your energy and keep commitments minimal",
    focusEnergy:   "Medium — deep introspective thinking is accessible",
    avoid:         ["Big presentations or pitches", "High-intensity workouts", "Overscheduled social days"],
    greenLight:    ["Solo creative work", "Rest without guilt", "Gentle connection with close friends"],
  },
  follicular: {
    affirmation: "You are full of potential and possibility. Now is the time to plant seeds.",
    hormones: [
      "Estrogen is rising — expect improved mood, energy, and cognitive sharpness",
      "Best phase for high-intensity training and ambitious new projects",
      "Creativity, learning, and strategic thinking are at their peak",
    ],
    activities:    ["HIIT & strength training", "Dancing or cardio classes", "Launching new projects", "Networking and planning", "Hiking and outdoor adventure"],
    foods:         ["Fermented foods (kimchi, yogurt)", "Flax & pumpkin seeds", "Leafy greens & cruciferous veg", "Eggs & legumes", "Sprouts & berries"],
    socialEnergy:  "Medium-high — great for planning social events you'll attend at peak",
    focusEnergy:   "High — ideal for learning, strategy, and new initiatives",
    avoid:         ["Overcommitting (save peak output for ovulatory)", "Skipping sleep in the excitement"],
    greenLight:    ["Starting a new course or project", "Brainstorming sessions", "First dates", "Gym challenges"],
  },
  ovulatory: {
    affirmation: "You radiate warmth and magnetism. Share your gifts with the world.",
    hormones: [
      "LH surge triggers ovulation — peak fertile window",
      "Testosterone peaks — confidence, libido, and charisma are highest",
      "Social and verbal fluency are at their absolute best",
    ],
    activities:    ["Intense cardio & group fitness", "Public speaking or presentations", "Social gatherings & parties", "High-stakes negotiations", "Creative collaboration"],
    foods:         ["Fiber-rich vegetables", "Colorful fresh fruits", "Zinc-rich pumpkin seeds", "Light proteins (fish, chicken)", "Cooling cucumber & mint"],
    socialEnergy:  "Peak — best time for first impressions and important conversations",
    focusEnergy:   "High — especially for communication-heavy or collaborative work",
    avoid:         ["Scheduling nothing — this window is brief, use it"],
    greenLight:    ["Job interviews", "First dates", "Big presentations", "Asking for a raise", "Important conversations"],
  },
  luteal: {
    affirmation: "Trust the ebb as much as the flow. This inward time holds deep wisdom.",
    hormones: [
      "Progesterone rises — body prepares for rest or pregnancy",
      "Energy begins to taper in the second half; honor slower rhythms",
      "Prioritize magnesium to ease bloating, cramps, and mood shifts",
    ],
    activities:    ["Pilates & swimming", "Creative solo projects", "Journaling & self-care rituals", "Gentle stretching", "Meal prepping & nesting"],
    foods:         ["Complex carbs (sweet potato, oats, quinoa)", "Magnesium-rich dark greens & nuts", "Chamomile or lemon balm tea", "Avocado & healthy fats", "Turmeric & anti-inflammatory spices"],
    socialEnergy:  "Medium → Low — prefer quality one-on-one over large groups",
    focusEnergy:   "Medium — detail-oriented, analytical tasks suit this phase well",
    avoid:         ["Overpacking your social calendar", "Ignoring pre-menstrual signals", "Comparing your output to ovulatory phase"],
    greenLight:    ["Editing & refining existing work", "Financial reviews", "Deep cleaning & organizing", "Solo creative flow"],
  },
};

// Combined moon + cycle scheduling tips
const COMBINED_TIPS = {
  "menstrual+low":  ["Stay home and rest without guilt", "Cancel non-essential plans", "Light candles, journal, brew tea"],
  "menstrual+high": ["Even on a high-moon day, your body calls for rest — honor it", "Attend only what truly nourishes you", "Let the moon's energy work internally"],
  "menstrual+peak": ["Heightened sensitivity during your period — emotions may run beautifully deep", "Meaningful one-on-one connection is possible", "Avoid chaotic or crowded environments"],
  "follicular+low": ["Channel rising energy into private planning — the world isn't ready yet", "Map out your goals while the moon resets", "Great for strategy documents and vision boards"],
  "follicular+high":["Rising cycle energy + building lunar momentum = ideal launch window", "Great for first dates and new friendships", "Schedule the pitch you've been putting off"],
  "follicular+peak":["Full moon amplifies your fresh follicular energy beautifully", "Say yes to spontaneous social plans", "A standout day for networking and visibility"],
  "ovulatory+low":  ["Your natural magnetism shines even on a quiet moon day", "Great for intimate one-on-one conversations", "Focused creative output over group settings today"],
  "ovulatory+high": ["Double whammy of social energy — lean into it", "Perfect for presentations, dates, and bold asks", "Your charisma is at maximum — show up fully"],
  "ovulatory+peak": ["🌟 PEAK DAY — cycle & moon align at maximum", "Schedule your most important event of the month here", "First dates, job interviews, launches — all exceptional today"],
  "luteal+low":     ["Quiet lunar energy supports your natural inward drift", "Ideal for solo deep-work sessions", "Protect your peace — small social circle only"],
  "luteal+high":    ["The waning moon mirrors your luteal wind-down beautifully", "Release any projects, habits, or relationships that drain you", "Analytical detail work is your superpower right now"],
  "luteal+peak":    ["Full moon during luteal can amplify emotions — prepare gently", "Avoid scheduling big confrontations or decisions", "Channel intensity into art, writing, or movement"],
};

const DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

// ─────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────
function getMoonPhaseData(date) {
  const knownNewMoon  = new Date(2000, 0, 6);
  const synodicMonth  = 29.53058867;
  const daysDiff      = (date - knownNewMoon) / 86400000;
  const phase         = ((daysDiff % synodicMonth) + synodicMonth) % synodicMonth;
  return { ...(MOON_PHASES.find(p => phase >= p.range[0] && phase < p.range[1]) || MOON_PHASES[7]), phase };
}

function getCycleDay(date, lastPeriodStart, cycleLength = 28) {
  if (!lastPeriodStart) return null;
  const start = new Date(lastPeriodStart); start.setHours(0,0,0,0);
  const d     = new Date(date);            d.setHours(0,0,0,0);
  const diff  = Math.floor((d - start) / 86400000);
  if (diff < 0) return null;
  return (diff % cycleLength) + 1;
}

function getCyclePhase(cycleDay, cycleLength = 28) {
  if (!cycleDay) return null;
  const r = cycleLength / 28;
  if (cycleDay <= Math.round(5 * r))  return "menstrual";
  if (cycleDay <= Math.round(13 * r)) return "follicular";
  if (cycleDay <= Math.round(17 * r)) return "ovulatory";
  return "luteal";
}

function getMoonEnergyTier(score) {
  if (score <= 2) return "low";
  if (score >= 5) return "peak";
  return "high";
}

function getCombinedTips(cyclePhase, moonScore) {
  if (!cyclePhase) return [];
  const tier = getMoonEnergyTier(moonScore);
  return COMBINED_TIPS[`${cyclePhase}+${tier}`] || [];
}

function getOverallEnergyScore(cyclePhase, moonScore) {
  if (!cyclePhase) return moonScore || 3;
  const cScore = CYCLE_PHASES[cyclePhase]?.energyScore || 3;
  return Math.round((cScore + moonScore) / 2);
}

function getWeatherIcon(code) {
  if (code === 0)   return "☀️";
  if (code <= 3)    return "⛅";
  if (code <= 49)   return "🌫️";
  if (code <= 69)   return "🌧️";
  if (code <= 79)   return "🌨️";
  if (code <= 99)   return "⛈️";
  return "🌤️";
}

function getEnergyColor(score) {
  const map = { 1:"#e8a0bf", 2:"#c9a0dc", 3:"#a0c4ff", 4:"#7ec8a0", 5:"#ffd700" };
  return map[score] || "#c9a0dc";
}

function getEnergyLabel(score) {
  const map = { 1:"Deep Rest", 2:"Quiet", 3:"Steady", 4:"Rising", 5:"Peak" };
  return map[score] || "Steady";
}

// ─────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────
export default function MoonCyclePlanner() {
  const today = new Date(); today.setHours(0,0,0,0);

  const [currentMonth,    setCurrentMonth]    = useState(today.getMonth());
  const [currentYear,     setCurrentYear]     = useState(today.getFullYear());
  const [selectedDate,    setSelectedDate]    = useState(today);
  const [activeTab,       setActiveTab]       = useState("calendar");
  const [weather,         setWeather]         = useState(null);
  const [periodLogs,      setPeriodLogs]      = useState({});
  const [cycleLength,     setCycleLength]     = useState(28);
  const [panelOpen,       setPanelOpen]       = useState(true);
  const [phaseNames,      setPhaseNames]      = useState(DEFAULT_PHASE_NAMES);
  const [lastPeriodStart, setLastPeriodStart] = useState(() => {
    const d = new Date(today); d.setDate(d.getDate() - 10);
    return d.toISOString().split("T")[0];
  });

  // Fetch weather
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,weather_code,relative_humidity_2m&temperature_unit=fahrenheit`;
        const data = await (await fetch(url)).json();
        setWeather(data.current);
      } catch {}
    });
  }, []);

  // Calendar
  const daysInMonth   = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMon = new Date(currentYear, currentMonth, 1).getDay();
  const prevMo = () => currentMonth === 0 ? (setCurrentMonth(11), setCurrentYear(y=>y-1)) : setCurrentMonth(m=>m-1);
  const nextMo = () => currentMonth === 11 ? (setCurrentMonth(0), setCurrentYear(y=>y+1)) : setCurrentMonth(m=>m+1);

  // Derived state for today
  const todayCycleDay   = getCycleDay(today, lastPeriodStart, cycleLength);
  const todayCyclePhase = getCyclePhase(todayCycleDay, cycleLength);
  const todayMoon       = getMoonPhaseData(today);
  const phaseInfo       = todayCyclePhase ? CYCLE_PHASES[todayCyclePhase] : null;
  const recs            = todayCyclePhase ? RECOMMENDATIONS[todayCyclePhase] : null;

  // Derived state for selected date
  const selCycleDay   = getCycleDay(selectedDate, lastPeriodStart, cycleLength);
  const selCyclePhase = getCyclePhase(selCycleDay, cycleLength);
  const selMoon       = getMoonPhaseData(selectedDate);
  const selPhaseInfo  = selCyclePhase ? CYCLE_PHASES[selCyclePhase] : null;
  const selRecs       = selCyclePhase ? RECOMMENDATIONS[selCyclePhase] : null;

  const nextPeriod = (() => {
    if (!lastPeriodStart) return null;
    const d = new Date(lastPeriodStart); d.setDate(d.getDate() + cycleLength); return d;
  })();

  const toggleLog = (dateStr, type) =>
    setPeriodLogs(prev => ({ ...prev, [dateStr]: { ...prev[dateStr], [type]: !prev[dateStr]?.[type] } }));

  const toggleSymptom = (dateStr, s) => {
    setPeriodLogs(prev => {
      const existing = prev[dateStr]?.symptoms || [];
      const updated  = existing.includes(s) ? existing.filter(x=>x!==s) : [...existing,s];
      return { ...prev, [dateStr]: { ...prev[dateStr], symptoms: updated } };
    });
  };

  const SYMPTOMS = ["Cramps","Bloating","Headache","Fatigue","Mood changes","Breast tenderness","Back pain","Nausea","Cravings","Brain fog","Low energy","Insomnia"];

  // ─── Weekly insights data (7 days from today) ───
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(d.getDate() + i);
    const cd  = getCycleDay(d, lastPeriodStart, cycleLength);
    const cp  = getCyclePhase(cd, cycleLength);
    const mp  = getMoonPhaseData(d);
    const score = getOverallEnergyScore(cp, mp.energyScore);
    return { date: d, cycleDay: cd, cyclePhase: cp, moon: mp, score };
  });

  // ─────────────────────────────────────────────
  //  STYLES
  // ─────────────────────────────────────────────
  const S = {
    app:        { fontFamily:"'Georgia',serif", background:"linear-gradient(145deg,#12052a 0%,#1a0a38 40%,#0e2a5a 100%)", minHeight:"100vh", color:"#e8d5f5" },
    header:     { background:"rgba(255,255,255,0.04)", borderBottom:"1px solid rgba(201,160,220,0.25)", padding:"14px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"10px" },
    title:      { fontSize:"20px", fontWeight:"bold", color:"#e8d5f5", margin:0, letterSpacing:"0.5px" },
    subtitle:   { fontSize:"11px", color:"#8070a8", marginTop:"2px" },
    badge:      (c) => ({ background:`${c}20`, border:`1px solid ${c}60`, borderRadius:"20px", padding:"4px 12px", fontSize:"12px", color:c, whiteSpace:"nowrap" }),
    main:       { padding:"14px 16px", maxWidth:"1100px", margin:"0 auto" },
    card:       { background:"rgba(255,255,255,0.04)", backdropFilter:"blur(10px)", borderRadius:"16px", border:"1px solid rgba(201,160,220,0.18)", padding:"18px", marginBottom:"14px" },
    sTitle:     { fontSize:"14px", fontWeight:"bold", color:"#c9a0dc", marginBottom:"12px", display:"flex", alignItems:"center", gap:"8px" },
    tabs:       { display:"flex", gap:"4px", background:"rgba(255,255,255,0.05)", borderRadius:"12px", padding:"4px", marginBottom:"14px" },
    tab:        (on) => ({ flex:1, padding:"8px 4px", textAlign:"center", borderRadius:"8px", cursor:"pointer", fontSize:"12px", background: on?"rgba(201,160,220,0.25)":"transparent", color: on?"#e8d5f5":"#8070a8", border:"none", fontWeight: on?"600":"normal", transition:"all .2s" }),
    navBtn:     { background:"rgba(255,255,255,0.08)", border:"1px solid rgba(201,160,220,0.25)", borderRadius:"50%", width:"30px", height:"30px", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#e8d5f5", fontSize:"15px" },
    calGrid:    { display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:"3px" },
    dayHdr:     { textAlign:"center", fontSize:"10px", color:"#6050a0", padding:"5px 2px", fontWeight:"700", letterSpacing:"0.5px" },
    dayCell:    (isToday,isSel,phase,hasLog) => ({
      aspectRatio:"1", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      borderRadius:"8px", cursor:"pointer", position:"relative",
      border:isSel?"2px solid #c9a0dc":isToday?"2px solid #e8a0bf":"2px solid transparent",
      background:isToday?"rgba(232,160,191,0.2)":isSel?"rgba(201,160,220,0.2)":phase?`${CYCLE_PHASES[phase].color}15`:"rgba(255,255,255,0.02)",
      transition:"all .15s", padding:"2px",
    }),
    dayNum:     (isToday,isSel) => ({ fontSize:"12px", fontWeight:(isToday||isSel)?"bold":"normal", color:isToday?"#e8a0bf":isSel?"#c9a0dc":"#e0d0f0", lineHeight:"1" }),
    moonTiny:   { fontSize:"8px", lineHeight:"1" },
    periodDot:  { width:"4px", height:"4px", borderRadius:"50%", background:"#e8a0bf", marginTop:"1px" },
    recItem:    { background:"rgba(255,255,255,0.03)", borderRadius:"10px", padding:"8px 12px", marginBottom:"6px", fontSize:"13px", borderLeft:"3px solid #c9a0dc", color:"#d0c0e8" },
    tipItem:    (color) => ({ background:`${color}12`, borderRadius:"10px", padding:"8px 12px", marginBottom:"6px", fontSize:"13px", borderLeft:`3px solid ${color}`, color:"#d0c0e8" }),
    input:      { background:"rgba(255,255,255,0.08)", border:"1px solid rgba(201,160,220,0.3)", borderRadius:"8px", padding:"8px 12px", color:"#e8d5f5", fontSize:"14px", width:"100%", boxSizing:"border-box" },
    logBtn:     (on,c="#c9a0dc") => ({ padding:"6px 14px", borderRadius:"20px", border:"none", cursor:"pointer", fontSize:"12px", fontWeight:"600", background: on?`linear-gradient(135deg,${c},#e8a0bf)`:"rgba(255,255,255,0.08)", color: on?"#12052a":"#c0b0d8", transition:"all .2s" }),
    chip:       (on,c="#c9a0dc") => ({ padding:"4px 10px", borderRadius:"20px", border:`1px solid ${on?c:"rgba(255,255,255,0.12)"}`, background: on?`${c}25`:"rgba(255,255,255,0.04)", cursor:"pointer", fontSize:"11px", color: on?c:"#7060a0", transition:"all .15s" }),
    splitLayout:{ display:"grid", gridTemplateColumns:"1fr", gap:"14px" },
  };

  // ─────────────────────────────────────────────
  //  WEEKLY INSIGHTS STRIP
  // ─────────────────────────────────────────────
  const renderWeekStrip = () => {
    const maxH = 40;
    return (
      <div style={{ ...S.card, padding:"16px 18px" }}>
        <div style={S.sTitle}>📊 Week Ahead — Energy Arc</div>
        <div style={{ display:"flex", gap:"4px", alignItems:"flex-end", justifyContent:"space-between" }}>
          {weekDays.map((wd, i) => {
            const color    = getEnergyColor(wd.score);
            const barH     = Math.max(8, (wd.score / 5) * maxH);
            const isT      = wd.date.getTime() === today.getTime();
            const isSel    = wd.date.getTime() === selectedDate.getTime();
            const cpInfo   = wd.cyclePhase ? CYCLE_PHASES[wd.cyclePhase] : null;
            return (
              <div key={i} onClick={() => { setSelectedDate(wd.date); setCurrentMonth(wd.date.getMonth()); setCurrentYear(wd.date.getFullYear()); }}
                style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", cursor:"pointer", gap:"3px" }}>
                <div style={{ fontSize:"10px", color:isSel?"#c9a0dc":isT?"#e8a0bf":"#6050a0", fontWeight: (isT||isSel)?"700":"normal" }}>
                  {DAYS[wd.date.getDay()].substring(0,2)}
                </div>
                <div style={{ fontSize:"11px" }}>{wd.moon.emoji}</div>
                <div style={{ width:"100%", display:"flex", alignItems:"flex-end", justifyContent:"center", height:`${maxH}px` }}>
                  <div style={{
                    width:"80%", height:`${barH}px`, borderRadius:"4px 4px 2px 2px",
                    background:`linear-gradient(to top,${color}88,${color})`,
                    border: isSel?`2px solid ${color}`:isT?"2px solid #e8a0bf":"none",
                    transition:"all .2s",
                  }}/>
                </div>
                <div style={{ fontSize:"9px", color:color, fontWeight:"600" }}>{getEnergyLabel(wd.score)}</div>
                <div style={{ fontSize:"10px" }}>{cpInfo?.emoji||"🌙"}</div>
                <div style={{ fontSize:"10px", color:"#5040a0" }}>{wd.date.getDate()}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display:"flex", gap:"12px", marginTop:"12px", flexWrap:"wrap", justifyContent:"center" }}>
          {[1,2,3,4,5].map(s => (
            <div key={s} style={{ display:"flex", alignItems:"center", gap:"4px", fontSize:"10px", color:"#6050a0" }}>
              <div style={{ width:"8px", height:"8px", borderRadius:"2px", background:getEnergyColor(s) }}/>
              {getEnergyLabel(s)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ─────────────────────────────────────────────
  //  DAY DETAIL PANEL
  // ─────────────────────────────────────────────
  const renderDayPanel = () => {
    const dateStr   = selectedDate.toISOString().split("T")[0];
    const log       = periodLogs[dateStr] || {};
    const symptoms  = log.symptoms || [];
    const isToday   = selectedDate.getTime() === today.getTime();
    const pInfo     = selPhaseInfo;
    const combinedScore = getOverallEnergyScore(selCyclePhase, selMoon.energyScore);
    const combinedTips  = getCombinedTips(selCyclePhase, selMoon.energyScore);
    const energyColor   = getEnergyColor(combinedScore);
    const phaseName     = selCyclePhase ? phaseNames[selCyclePhase] : null;

    return (
      <div style={{ ...S.card, borderTop:`3px solid ${pInfo?.color||"#c9a0dc"}`, height:"fit-content" }}>
        {/* Date header */}
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:"14px" }}>
          <div>
            <div style={{ fontSize:"15px", fontWeight:"bold", color:"#e8d5f5" }}>
              {selectedDate.toLocaleDateString("en-US",{weekday:"long"})}
              {isToday && <span style={{ marginLeft:"8px", ...S.badge("#e8a0bf"), fontSize:"10px", padding:"1px 8px", display:"inline-block" }}>Today</span>}
            </div>
            <div style={{ fontSize:"12px", color:"#7060a0" }}>
              {selectedDate.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:"22px" }}>{selMoon.emoji}</div>
          </div>
        </div>

        {/* Energy summary */}
        <div style={{ background:`${energyColor}15`, border:`1px solid ${energyColor}40`, borderRadius:"12px", padding:"12px", marginBottom:"14px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"8px" }}>
            <div style={{ fontSize:"12px", color:"#9080b8", fontWeight:"600", letterSpacing:"0.5px" }}>OVERALL ENERGY</div>
            <div style={{ display:"flex", gap:"3px" }}>
              {[1,2,3,4,5].map(i => (
                <div key={i} style={{ width:"10px", height:"10px", borderRadius:"50%", background: i<=combinedScore?energyColor:"rgba(255,255,255,0.1)" }}/>
              ))}
            </div>
          </div>
          <div style={{ fontSize:"13px", color:energyColor, fontWeight:"bold", marginBottom:"4px" }}>
            {getEnergyLabel(combinedScore)} · {selMoon.energyWord}
          </div>
          {pInfo && selCycleDay && (
            <div style={{ fontSize:"12px", color:"#9080b8" }}>
              {phaseName} Phase · Day {selCycleDay}
            </div>
          )}
          <div style={{ fontSize:"12px", color:"#a090c0", marginTop:"6px", lineHeight:"1.5" }}>
            {selMoon.description}
          </div>
        </div>

        {/* Combined scheduling tips */}
        {combinedTips.length > 0 && (
          <div style={{ marginBottom:"14px" }}>
            <div style={{ fontSize:"12px", fontWeight:"700", color:"#c9a0dc", letterSpacing:"0.5px", marginBottom:"8px" }}>✦ SCHEDULING TIPS</div>
            {combinedTips.map((t,i) => (
              <div key={i} style={S.tipItem(selMoon.energyScore >= 4 ? "#ffd700" : pInfo?.color||"#c9a0dc")}>
                {t}
              </div>
            ))}
          </div>
        )}

        {/* Green light / avoid */}
        {selRecs && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px", marginBottom:"14px" }}>
            <div>
              <div style={{ fontSize:"11px", color:"#7ec8a0", fontWeight:"700", letterSpacing:"0.5px", marginBottom:"6px" }}>✅ GREEN LIGHT</div>
              {selRecs.greenLight.map((g,i) => (
                <div key={i} style={{ fontSize:"11px", color:"#c0d8c8", marginBottom:"4px", paddingLeft:"8px" }}>• {g}</div>
              ))}
            </div>
            <div>
              <div style={{ fontSize:"11px", color:"#e8a0bf", fontWeight:"700", letterSpacing:"0.5px", marginBottom:"6px" }}>⚠ AVOID</div>
              {selRecs.avoid.map((a,i) => (
                <div key={i} style={{ fontSize:"11px", color:"#d0b0b8", marginBottom:"4px", paddingLeft:"8px" }}>• {a}</div>
              ))}
            </div>
          </div>
        )}

        {/* Log buttons */}
        <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:"12px", marginBottom:"12px" }}>
          <div style={{ fontSize:"12px", fontWeight:"700", color:"#9080b8", letterSpacing:"0.5px", marginBottom:"8px" }}>📋 LOG</div>
          <div style={{ display:"flex", gap:"6px", flexWrap:"wrap" }}>
            <button style={S.logBtn(log.period,"#e8a0bf")}  onClick={()=>toggleLog(dateStr,"period")}>🩸 {log.period?"Period ✓":"Period"}</button>
            <button style={S.logBtn(log.spotting,"#c9a0dc")} onClick={()=>toggleLog(dateStr,"spotting")}>💧 {log.spotting?"Spotting ✓":"Spotting"}</button>
            <button style={S.logBtn(log.intimacy,"#ffd700")} onClick={()=>toggleLog(dateStr,"intimacy")}>💕 {log.intimacy?"Intimacy ✓":"Intimacy"}</button>
          </div>
        </div>

        {/* Symptoms */}
        <div style={{ marginBottom:"12px" }}>
          <div style={{ fontSize:"12px", fontWeight:"700", color:"#9080b8", letterSpacing:"0.5px", marginBottom:"8px" }}>🩺 SYMPTOMS</div>
          <div style={{ display:"flex", gap:"5px", flexWrap:"wrap" }}>
            {SYMPTOMS.map(s => (
              <button key={s} style={S.chip(symptoms.includes(s),"#c9a0dc")} onClick={()=>toggleSymptom(dateStr,s)}>{s}</button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <div style={{ fontSize:"12px", fontWeight:"700", color:"#9080b8", letterSpacing:"0.5px", marginBottom:"6px" }}>📝 NOTES</div>
          <textarea
            placeholder="How are you feeling today…"
            value={log.notes||""}
            onChange={e=>setPeriodLogs(prev=>({...prev,[dateStr]:{...prev[dateStr],notes:e.target.value}}))}
            style={{ ...S.input, height:"64px", resize:"vertical", fontFamily:"inherit", fontSize:"13px" }}
          />
        </div>
      </div>
    );
  };

  // ─────────────────────────────────────────────
  //  CALENDAR TAB
  // ─────────────────────────────────────────────
  const renderCalendar = () => {
    const cells = Array(firstDayOfMon).fill(null).concat(Array.from({length:daysInMonth},(_,i)=>i+1));
    return (
      <div>
        {/* Two-column layout */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:"14px" }}>
          {/* Calendar grid */}
          <div style={S.card}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"14px" }}>
              <button style={S.navBtn} onClick={prevMo}>‹</button>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:"16px", fontWeight:"bold", color:"#e8d5f5" }}>{MONTHS[currentMonth]} {currentYear}</div>
              </div>
              <button style={S.navBtn} onClick={nextMo}>›</button>
            </div>
            <div style={S.calGrid}>
              {DAYS.map(d => <div key={d} style={S.dayHdr}>{d.substring(0,2)}</div>)}
              {cells.map((day,i) => {
                if (!day) return <div key={`e${i}`}/>;
                const date    = new Date(currentYear,currentMonth,day);
                const dateStr = date.toISOString().split("T")[0];
                const isToday = date.getTime()===today.getTime();
                const isSel   = date.getTime()===selectedDate.getTime();
                const moon    = getMoonPhaseData(date);
                const cd      = getCycleDay(date,lastPeriodStart,cycleLength);
                const cp      = getCyclePhase(cd,cycleLength);
                const hasLog  = periodLogs[dateStr]?.period;
                return (
                  <div key={day} style={S.dayCell(isToday,isSel,cp,hasLog)}
                    onClick={()=>{ setSelectedDate(date); setPanelOpen(true); }}>
                    <span style={S.dayNum(isToday,isSel)}>{day}</span>
                    <span style={S.moonTiny}>{moon.emoji}</span>
                    {(hasLog||(cp==="menstrual"&&cd&&cd<=5)) && <div style={S.periodDot}/>}
                  </div>
                );
              })}
            </div>
            {/* Legend */}
            <div style={{ display:"flex", gap:"10px", marginTop:"12px", flexWrap:"wrap" }}>
              {Object.entries(CYCLE_PHASES).map(([k,v]) => (
                <div key={k} style={{ display:"flex", alignItems:"center", gap:"5px", fontSize:"10px", color:"#6050a0" }}>
                  <div style={{ width:"8px", height:"8px", borderRadius:"2px", background:v.color }}/>
                  {phaseNames[k]}
                </div>
              ))}
            </div>
          </div>

          {/* Day panel */}
          {panelOpen && renderDayPanel()}
        </div>

        {/* Weekly insights strip */}
        {renderWeekStrip()}
      </div>
    );
  };

  // ─────────────────────────────────────────────
  //  TODAY TAB
  // ─────────────────────────────────────────────
  const renderToday = () => {
    const combinedScore = getOverallEnergyScore(todayCyclePhase, todayMoon.energyScore);
    const energyColor   = getEnergyColor(combinedScore);
    const combinedTips  = getCombinedTips(todayCyclePhase, todayMoon.energyScore);

    return (
      <div>
        {/* Hero energy card */}
        <div style={{ ...S.card, background:`linear-gradient(135deg,rgba(18,5,42,0.9),rgba(22,10,56,0.9))`, borderLeft:`4px solid ${energyColor}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:"16px", marginBottom:"14px" }}>
            <div style={{ fontSize:"50px", lineHeight:"1" }}>{todayMoon.emoji}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:"11px", color:"#7060a0", letterSpacing:"1px", fontWeight:"700", marginBottom:"4px" }}>TODAY'S ENERGY</div>
              <div style={{ fontSize:"20px", fontWeight:"bold", color:energyColor }}>{getEnergyLabel(combinedScore)} · {todayMoon.energyWord}</div>
              <div style={{ display:"flex", gap:"3px", marginTop:"6px" }}>
                {[1,2,3,4,5].map(i=>(
                  <div key={i} style={{ width:"14px", height:"14px", borderRadius:"50%", background: i<=combinedScore?energyColor:"rgba(255,255,255,0.1)" }}/>
                ))}
              </div>
            </div>
            {phaseInfo && (
              <div style={{ textAlign:"center", background:`${phaseInfo.color}15`, border:`1px solid ${phaseInfo.color}40`, borderRadius:"12px", padding:"10px 14px" }}>
                <div style={{ fontSize:"22px" }}>{phaseInfo.emoji}</div>
                <div style={{ fontSize:"11px", color:phaseInfo.color, fontWeight:"700" }}>{phaseNames[todayCyclePhase]}</div>
                {todayCycleDay && <div style={{ fontSize:"10px", color:"#6050a0" }}>Day {todayCycleDay}/{cycleLength}</div>}
              </div>
            )}
          </div>
          {recs && <div style={{ fontSize:"14px", color:"#b0a0cc", fontStyle:"italic", lineHeight:"1.6" }}>{recs.affirmation}</div>}
        </div>

        {/* Moon + Cycle combined reading */}
        <div style={S.card}>
          <div style={S.sTitle}>🌙 Moon Energy</div>
          <div style={{ fontSize:"13px", color:"#a090c0", lineHeight:"1.6", marginBottom:"10px" }}>{todayMoon.description}</div>
          {combinedTips.length > 0 && combinedTips.map((t,i) => (
            <div key={i} style={S.tipItem(energyColor)}>{t}</div>
          ))}
        </div>

        {/* Hormone insights */}
        {recs && (
          <div style={S.card}>
            <div style={S.sTitle}>🔬 Hormone Insights</div>
            {recs.hormones.map((h,i) => <div key={i} style={S.recItem}>{h}</div>)}
          </div>
        )}

        {/* Green light / avoid */}
        {recs && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px" }}>
            <div style={S.card}>
              <div style={S.sTitle}>✅ Green Light</div>
              {recs.greenLight.map((g,i) => (
                <div key={i} style={{ ...S.recItem, borderLeftColor:"#7ec8a0" }}>{g}</div>
              ))}
            </div>
            <div style={S.card}>
              <div style={S.sTitle}>⚠ Take Care</div>
              {recs.avoid.map((a,i) => (
                <div key={i} style={{ ...S.recItem, borderLeftColor:"#e8a0bf" }}>{a}</div>
              ))}
            </div>
          </div>
        )}

        {/* Social & Focus energy bars */}
        {recs && (
          <div style={S.card}>
            <div style={S.sTitle}>⚡ Energy Forecast</div>
            {[["👥 Social", recs.socialEnergy],["🧠 Focus", recs.focusEnergy]].map(([label,val])=>(
              <div key={label} style={{ marginBottom:"10px" }}>
                <div style={{ fontSize:"12px", color:"#9080b8", marginBottom:"4px" }}>{label}</div>
                <div style={{ fontSize:"13px", color:"#d0c0e8" }}>{val}</div>
              </div>
            ))}
          </div>
        )}

        {/* Activities */}
        {recs && (
          <div style={S.card}>
            <div style={S.sTitle}>🏃 Best Activities</div>
            {recs.activities.map((a,i) => <div key={i} style={S.recItem}>✦ {a}</div>)}
          </div>
        )}

        {/* Foods */}
        {recs && (
          <div style={S.card}>
            <div style={S.sTitle}>🌿 Nourishment</div>
            {recs.foods.map((f,i) => <div key={i} style={S.recItem}>✦ {f}</div>)}
          </div>
        )}

        {/* Weather */}
        {weather && (
          <div style={S.card}>
            <div style={S.sTitle}>🌤 Weather</div>
            <div style={{ display:"flex", gap:"18px", alignItems:"center", flexWrap:"wrap" }}>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:"34px" }}>{getWeatherIcon(weather.weather_code)}</div>
                <div style={{ fontSize:"20px", fontWeight:"bold", color:"#e8d5f5" }}>{Math.round(weather.temperature_2m)}°F</div>
              </div>
              <div style={{ fontSize:"12px", color:"#9080b8", display:"flex", flexDirection:"column", gap:"5px" }}>
                <div>💧 Humidity: {weather.relative_humidity_2m}%</div>
                {weather.relative_humidity_2m > 70 && <div style={{ color:"#a0c4ff" }}>High humidity — cooling foods & hydration today</div>}
                {weather.temperature_2m < 50       && <div style={{ color:"#a0c4ff" }}>Cold day — warming spices, soups, & movement help</div>}
                {weather.temperature_2m > 80       && <div style={{ color:"#e8a0bf" }}>Hot day — extra hydration & mint or cucumber water</div>}
              </div>
            </div>
          </div>
        )}

        {renderWeekStrip()}
      </div>
    );
  };

  // ─────────────────────────────────────────────
  //  SETTINGS TAB
  // ─────────────────────────────────────────────
  const renderSettings = () => (
    <div>
      {/* Cycle settings */}
      <div style={S.card}>
        <div style={S.sTitle}>⚙️ Cycle Settings</div>
        <div style={{ marginBottom:"14px" }}>
          <label style={{ display:"block", fontSize:"12px", color:"#7060a0", marginBottom:"5px" }}>Last Period Start Date</label>
          <input type="date" value={lastPeriodStart} onChange={e=>setLastPeriodStart(e.target.value)} style={S.input}/>
        </div>
        <div style={{ marginBottom:"14px" }}>
          <label style={{ display:"block", fontSize:"12px", color:"#7060a0", marginBottom:"5px" }}>
            Average Cycle Length: <strong style={{ color:"#c9a0dc" }}>{cycleLength} days</strong>
          </label>
          <input type="range" min="21" max="35" value={cycleLength}
            onChange={e=>setCycleLength(Number(e.target.value))} style={{ width:"100%", accentColor:"#c9a0dc" }}/>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:"10px", color:"#5040a0" }}>
            <span>21 days</span><span>35 days</span>
          </div>
        </div>
        {nextPeriod && (
          <div style={{ background:"rgba(201,160,220,0.08)", borderRadius:"12px", padding:"12px", border:"1px solid rgba(201,160,220,0.2)" }}>
            <div style={{ fontSize:"11px", color:"#7060a0", marginBottom:"3px" }}>🌸 Next Period Predicted</div>
            <div style={{ fontSize:"16px", fontWeight:"bold", color:"#c9a0dc" }}>
              {nextPeriod.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
            </div>
            <div style={{ fontSize:"11px", color:"#7060a0", marginTop:"3px" }}>
              {Math.ceil((nextPeriod-today)/86400000)} days from today
            </div>
          </div>
        )}
      </div>

      {/* Custom phase names */}
      <div style={S.card}>
        <div style={S.sTitle}>🏷 Customize Phase Names</div>
        <div style={{ fontSize:"12px", color:"#7060a0", marginBottom:"12px" }}>Give your phases names that feel personal and meaningful.</div>
        {Object.entries(CYCLE_PHASES).map(([key, val]) => (
          <div key={key} style={{ marginBottom:"10px" }}>
            <label style={{ display:"block", fontSize:"11px", color:val.color, marginBottom:"4px", fontWeight:"600", letterSpacing:"0.5px" }}>
              {val.emoji} {val.defaultName} (default)
            </label>
            <input
              type="text"
              value={phaseNames[key]}
              placeholder={val.defaultName}
              onChange={e => setPhaseNames(prev => ({...prev,[key]:e.target.value||val.defaultName}))}
              style={{ ...S.input, borderColor:`${val.color}40` }}
            />
          </div>
        ))}
        <button
          onClick={() => setPhaseNames(DEFAULT_PHASE_NAMES)}
          style={{ ...S.logBtn(false), fontSize:"12px", marginTop:"4px" }}>
          Reset to defaults
        </button>
      </div>

      {/* Moon phase reference */}
      <div style={S.card}>
        <div style={S.sTitle}>🌙 Moon Phase Reference</div>
        {MOON_PHASES.map(p => (
          <div key={p.name} style={{ display:"flex", alignItems:"flex-start", gap:"12px", padding:"10px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
            <span style={{ fontSize:"20px", width:"26px", textAlign:"center", flexShrink:0 }}>{p.emoji}</span>
            <div>
              <div style={{ fontSize:"13px", color:"#e8d5f5", fontWeight:"600", marginBottom:"2px" }}>
                {p.name} <span style={{ color:getEnergyColor(p.energyScore), fontSize:"11px" }}>· {p.energyWord}</span>
              </div>
              <div style={{ fontSize:"11px", color:"#6050a0" }}>{p.description}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Cycle phase reference */}
      <div style={S.card}>
        <div style={S.sTitle}>🌸 Cycle Phase Reference</div>
        {Object.entries(CYCLE_PHASES).map(([k,v]) => (
          <div key={k} style={{ padding:"12px", borderRadius:"10px", background:`${v.color}10`, border:`1px solid ${v.color}30`, marginBottom:"8px" }}>
            <div style={{ fontSize:"13px", color:v.color, fontWeight:"bold", marginBottom:"3px" }}>{v.emoji} {phaseNames[k]}</div>
            <div style={{ fontSize:"11px", color:"#7060a0" }}>
              Days {v.days[0]}–{v.days[1]} of a 28-day cycle · {RECOMMENDATIONS[k].socialEnergy}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ─────────────────────────────────────────────
  //  MAIN RENDER
  // ─────────────────────────────────────────────
  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.title}>🌙 Moon Cycle Planner</h1>
          <div style={S.subtitle}>{today.toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap" }}>
          {weather && <div style={S.badge("#a0c4ff")}>{getWeatherIcon(weather.weather_code)} {Math.round(weather.temperature_2m)}°F · {weather.relative_humidity_2m}%</div>}
          {phaseInfo && <div style={S.badge(phaseInfo.color)}>{phaseInfo.emoji} {phaseNames[todayCyclePhase]}{todayCycleDay?` · Day ${todayCycleDay}`:""}</div>}
          <div style={S.badge("#d4af37")}>{todayMoon.emoji} {todayMoon.name}</div>
        </div>
      </div>

      {/* Content */}
      <div style={S.main}>
        <div style={S.tabs}>
          {[["calendar","📅 Calendar"],["today","✨ Today"],["settings","⚙️ Settings"]].map(([t,l]) => (
            <button key={t} style={S.tab(activeTab===t)} onClick={()=>setActiveTab(t)}>{l}</button>
          ))}
        </div>
        {activeTab==="calendar" && renderCalendar()}
        {activeTab==="today"    && renderToday()}
        {activeTab==="settings" && renderSettings()}
      </div>
    </div>
  );
}
