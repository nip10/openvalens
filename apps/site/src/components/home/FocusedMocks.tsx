/**
 * Focused, zoomed-in Bloom UI feature mocks for the OpenValens landing site
 * (English and European Portuguese). Uses the synthetic demo account's real
 * figures, zero inline styles (strict CSP), zero banned terms, and no "PDF"
 * or "Bluetooth" labels.
 */
import type { Locale } from "../../lib/site";

interface MockProps {
  locale?: Locale;
  theme?: "light" | "dark";
}

const MOCK_COPY = {
  en: {
    todayGreeting: "Good afternoon, Alex",
    todayDate: "Monday, October 26 · Synthetic demo",
    synced: "Wearable synced",
    sleep: "Sleep",
    optimal: "Optimal",
    steps: "Steps",
    usual: "Usual: 7.2k",
    heartRate: "Heart rate",
    todayAvg: "Today avg",
    weight: "Weight",
    weightDelta: "−0.5 kg / 30d",
    weightChart: "Weight · last 90 days",
    weightYesterday: "70.0 kg yesterday",
    labsTitle: "Lab results",
    labsSub: "Marker by marker · Printable for appointments",
    labsBadge: "Printable / CSV",
    samples: "3 samples",
    dateOct: "Oct 8",
    markers: [
      { name: "Hemoglobin", value: "13.6 g/dL" },
      { name: "Ferritin", value: "34 ng/mL" },
      { name: "Vitamin D", value: "41 ng/mL" },
      { name: "HbA1c", value: "5.4 %" },
      { name: "Fasting glucose", value: "92 mg/dL" },
      { name: "LDL cholesterol", value: "109 mg/dL" },
    ],
    lastNight: "Last night · 23:20 – 06:51",
    avg7d: "7-day avg",
    target: "Target",
    awake: "Awake",
    light: "Light",
    deep: "Deep",
    rem: "REM",
    trend30d: "30-day trend",
    target8h: "Target 8h",
    mealsTitle: "Meal diary",
    mealsSub: "USDA & Open Food Facts · Zero ads",
    streak: "3-day streak",
    energy: "Energy",
    protein: "Protein",
    carbs: "Carbs",
    fibre: "Fibre",
    breakfast: "Rolled oats & Greek yogurt",
    breakfastSub: "Breakfast · 60 g + 150 g",
    lunch: "Grilled salmon & quinoa",
    lunchSub: "Lunch · USDA catalog",
    workoutTitle: "Morning trail run",
    workoutSub: "Direct from wearable · Garmin Forerunner",
    distance: "Distance",
    avgPace: "Avg pace",
    avgHr: "Avg HR",
    activeWeek: "Active minutes · this week",
    totalMin: "285 min total",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    wearTitle: (androidCount: string) => `${androidCount} wearables, straight in`,
    wearSub: (iphoneCount: string) => `${iphoneCount} on iPhone · No maker app or cloud required`,
    directSync: "Direct sync",
    wearMore: "+ Apple Health, Health Connect & scales",
    run: "Run",
    privateRecord: "Your private record",
    euCloud: "EU Cloud",
  },
  pt: {
    todayGreeting: "Boa tarde, Alex",
    todayDate: "Segunda, 26 de outubro · Demonstração sintética",
    synced: "Dispositivo sincronizado",
    sleep: "Sono",
    optimal: "Ideal",
    steps: "Passos",
    usual: "Habitual: 7,2k",
    heartRate: "Freq. cardíaca",
    todayAvg: "Média de hoje",
    weight: "Peso",
    weightDelta: "−0,5 kg / 30d",
    weightChart: "Peso · últimos 90 dias",
    weightYesterday: "70,0 kg ontem",
    labsTitle: "Análises clínicas",
    labsSub: "Parâmetro a parâmetro · Página para imprimir",
    labsBadge: "Imprimir / CSV",
    samples: "3 registos",
    dateOct: "8 out",
    markers: [
      { name: "Hemoglobina", value: "13,6 g/dL" },
      { name: "Ferritina", value: "34 ng/mL" },
      { name: "Vitamina D", value: "41 ng/mL" },
      { name: "HbA1c", value: "5,4 %" },
      { name: "Glicose em jejum", value: "92 mg/dL" },
      { name: "Colesterol LDL", value: "109 mg/dL" },
    ],
    lastNight: "Última noite · 23:20 – 06:51",
    avg7d: "Média 7 dias",
    target: "Objetivo",
    awake: "Acordado",
    light: "Leve",
    deep: "Profundo",
    rem: "REM",
    trend30d: "Tendência 30 dias",
    target8h: "Objetivo 8h",
    mealsTitle: "Diário de refeições",
    mealsSub: "USDA & Open Food Facts · Sem anúncios",
    streak: "3 dias seguidos",
    energy: "Energia",
    protein: "Proteína",
    carbs: "Hidratos",
    fibre: "Fibra",
    breakfast: "Aveia com iogurte grego",
    breakfastSub: "Pequeno-almoço · 60 g + 150 g",
    lunch: "Salmão grelhado com quinoa",
    lunchSub: "Almoço · Catálogo USDA",
    workoutTitle: "Corrida matinal",
    workoutSub: "Direto do relógio · Garmin Forerunner",
    distance: "Distância",
    avgPace: "Ritmo médio",
    avgHr: "FC média",
    activeWeek: "Minutos ativos · esta semana",
    totalMin: "285 min no total",
    days: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    wearTitle: (androidCount: string) => `${androidCount} dispositivos, sem intermediários`,
    wearSub: (iphoneCount: string) => `${iphoneCount} no iPhone · Sem aplicação do fabricante`,
    directSync: "Sincronização direta",
    wearMore: "+ Apple Health, Health Connect e balanças",
    run: "Corrida",
    privateRecord: "O seu registo privado",
    euCloud: "Cloud na UE",
  },
} as const;

export function TodayWidgetMock({ locale = "en", theme = "light" }: MockProps) {
  const c = MOCK_COPY[locale];
  return (
    <div className={`fm-wrap fm-${theme}`}>
      <div className="fm-head">
        <div>
          <span className="fm-title">{c.todayGreeting}</span>
          <span className="fm-sub">{c.todayDate}</span>
        </div>
        <span className="fm-badge fm-badge-good">{c.synced}</span>
      </div>

      <div className="fm-stat-grid">
        <div className="fm-stat">
          <span className="fm-stat-top">
            <span>{c.sleep}</span>
            <span className="fm-dot fm-dot-sleep" />
          </span>
          <strong className="fm-figure">8h 12m</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-sleep fm-w-88" />
          </div>
          <span className="fm-pill fm-pill-good">{c.optimal}</span>
        </div>

        <div className="fm-stat">
          <span className="fm-stat-top">
            <span>{c.steps}</span>
            <span className="fm-dot fm-dot-steps" />
          </span>
          <strong className="fm-figure">{locale === "pt" ? "4,6k" : "4.6k"}</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-steps fm-w-62" />
          </div>
          <span className="fm-meta">{c.usual}</span>
        </div>

        <div className="fm-stat">
          <span className="fm-stat-top">
            <span>{c.heartRate}</span>
            <span className="fm-dot fm-dot-heart" />
          </span>
          <strong className="fm-figure">74 bpm</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-heart fm-w-54" />
          </div>
          <span className="fm-meta">{c.todayAvg}</span>
        </div>

        <div className="fm-stat">
          <span className="fm-stat-top">
            <span>{c.weight}</span>
            <span className="fm-dot fm-dot-weight" />
          </span>
          <strong className="fm-figure">{locale === "pt" ? "70,0 kg" : "70.0 kg"}</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-weight fm-w-74" />
          </div>
          <span className="fm-meta">{c.weightDelta}</span>
        </div>
      </div>

      <div className="fm-chart-card">
        <div className="fm-chart-head">
          <span className="fm-chart-title">{c.weightChart}</span>
          <span className="fm-meta">{c.weightYesterday}</span>
        </div>
        <svg className="fm-spark" viewBox="0 0 560 110" aria-hidden="true">
          <defs>
            <linearGradient id={`wt-grad-${locale}-${theme}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6f9c63" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#6f9c63" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="30" x2="560" y2="30" className="fm-grid-line" />
          <line x1="0" y1="70" x2="560" y2="70" className="fm-grid-line" />
          <path
            d="M0,34 C40,26 65,42 105,36 C145,30 175,54 215,48 C255,42 290,64 335,58 C380,52 415,72 465,68 C505,64 530,76 560,72 L560,110 L0,110 Z"
            fill={`url(#wt-grad-${locale}-${theme})`}
          />
          <path
            d="M0,34 C40,26 65,42 105,36 C145,30 175,54 215,48 C255,42 290,64 335,58 C380,52 415,72 465,68 C505,64 530,76 560,72"
            fill="none"
            stroke="#6f9c63"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="556" cy="72" r="5" fill="#6f9c63" />
        </svg>
      </div>
    </div>
  );
}

export function LabsWidgetMock({ locale = "en", theme = "light" }: MockProps) {
  const c = MOCK_COPY[locale];
  return (
    <div className={`fm-wrap fm-${theme}`}>
      <div className="fm-head">
        <div>
          <span className="fm-title">{c.labsTitle}</span>
          <span className="fm-sub">{c.labsSub}</span>
        </div>
        <span className="fm-badge fm-badge-water">{c.labsBadge}</span>
      </div>
      <div className="fm-labs-grid">
        {c.markers.map((m) => (
          <div key={m.name} className="fm-lab-card">
            <div className="fm-lab-top">
              <span className="fm-lab-name">{m.name}</span>
              <span className="fm-lab-val">{m.value}</span>
            </div>
            <div className="fm-lab-foot">
              <span>{c.dateOct}</span>
              <span>{c.samples}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SleepWidgetMock({ locale = "en", theme = "light" }: MockProps) {
  const c = MOCK_COPY[locale];
  return (
    <div className={`fm-wrap fm-${theme}`}>
      <div className="fm-sleep-hero">
        <div>
          <span className="fm-meta">{c.lastNight}</span>
          <div className="fm-sleep-big">
            <strong>8h 12m</strong>
            <span className="fm-pill fm-pill-good">{c.optimal}</span>
          </div>
        </div>
        <div className="fm-sleep-avgs">
          <div>
            <span className="fm-meta">{c.avg7d}</span>
            <strong>7h 42m</strong>
          </div>
          <div>
            <span className="fm-meta">{c.target}</span>
            <strong>8h</strong>
          </div>
        </div>
      </div>

      <div className="fm-stage-bar" aria-label={c.sleep}>
        <span className="fm-seg fm-seg-awake" />
        <span className="fm-seg fm-seg-light" />
        <span className="fm-seg fm-seg-deep" />
        <span className="fm-seg fm-seg-rem" />
      </div>

      <div className="fm-stage-legend">
        <span>
          <span className="fm-leg-dot fm-seg-awake" aria-hidden="true" /> {c.awake}{" "}
          <strong>19m</strong>
        </span>
        <span>
          <span className="fm-leg-dot fm-seg-light" aria-hidden="true" /> {c.light}{" "}
          <strong>4h 2m</strong>
        </span>
        <span>
          <span className="fm-leg-dot fm-seg-deep" aria-hidden="true" /> {c.deep}{" "}
          <strong>2h 8m</strong>
        </span>
        <span>
          <span className="fm-leg-dot fm-seg-rem" aria-hidden="true" /> {c.rem}{" "}
          <strong>2h 2m</strong>
        </span>
      </div>

      <div className="fm-chart-card">
        <div className="fm-chart-head">
          <span className="fm-chart-title">{c.trend30d}</span>
          <span className="fm-meta">{c.target8h}</span>
        </div>
        <svg className="fm-spark" viewBox="0 0 560 90" aria-hidden="true">
          <defs>
            <linearGradient id={`slp-grad-${locale}-${theme}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8f72d8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#8f72d8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="28" x2="560" y2="28" className="fm-target-line" />
          <path
            d="M0,38 C45,28 80,46 130,30 C180,18 220,34 275,26 C330,18 370,48 430,38 C480,28 520,22 560,26 L560,90 L0,90 Z"
            fill={`url(#slp-grad-${locale}-${theme})`}
          />
          <path
            d="M0,38 C45,28 80,46 130,30 C180,18 220,34 275,26 C330,18 370,48 430,38 C480,28 520,22 560,26"
            fill="none"
            stroke="#8f72d8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

export function MealsWidgetMock({ locale = "en", theme = "light" }: MockProps) {
  const c = MOCK_COPY[locale];
  return (
    <div className={`fm-wrap fm-${theme}`}>
      <div className="fm-head">
        <div>
          <span className="fm-title">{c.mealsTitle}</span>
          <span className="fm-sub">{c.mealsSub}</span>
        </div>
        <span className="fm-badge fm-badge-food">{c.streak}</span>
      </div>

      <div className="fm-macro-grid">
        <div className="fm-macro">
          <span className="fm-meta">{c.energy}</span>
          <strong>921 kcal</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-food fm-w-54" />
          </div>
        </div>
        <div className="fm-macro">
          <span className="fm-meta">{c.protein}</span>
          <strong className="fm-c-protein">{locale === "pt" ? "69,7 g" : "69.7 g"}</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-protein fm-w-62" />
          </div>
        </div>
        <div className="fm-macro">
          <span className="fm-meta">{c.carbs}</span>
          <strong className="fm-c-carbs">{locale === "pt" ? "128,6 g" : "128.6 g"}</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-carbs fm-w-74" />
          </div>
        </div>
        <div className="fm-macro">
          <span className="fm-meta">{c.fibre}</span>
          <strong className="fm-c-fibre">{locale === "pt" ? "15,1 g" : "15.1 g"}</strong>
          <div className="fm-bar">
            <span className="fm-bar-fill fm-fill-fibre fm-w-62" />
          </div>
        </div>
      </div>

      <div className="fm-food-list">
        <div className="fm-food-row">
          <div>
            <strong>{c.breakfast}</strong>
            <span className="fm-meta">{c.breakfastSub}</span>
          </div>
          <span className="fm-food-kcal">368 kcal</span>
        </div>
        <div className="fm-food-row">
          <div>
            <strong>{c.lunch}</strong>
            <span className="fm-meta">{c.lunchSub}</span>
          </div>
          <span className="fm-food-kcal">553 kcal</span>
        </div>
      </div>
    </div>
  );
}

export function WorkoutsWidgetMock({ locale = "en", theme = "light" }: MockProps) {
  const c = MOCK_COPY[locale];
  const heights = [
    "fm-bh-55",
    "fm-bh-85",
    "fm-bh-30",
    "fm-bh-70",
    "fm-bh-95",
    "fm-bh-60",
    "fm-bh-45",
  ];

  return (
    <div className={`fm-wrap fm-${theme}`}>
      <div className="fm-head">
        <div>
          <span className="fm-title">{c.workoutTitle}</span>
          <span className="fm-sub">{c.workoutSub}</span>
        </div>
        <span className="fm-badge fm-badge-steps">42 min</span>
      </div>

      <div className="fm-stat-grid fm-stat-3">
        <div className="fm-stat">
          <span className="fm-meta">{c.distance}</span>
          <strong className="fm-figure">{locale === "pt" ? "7,4 km" : "7.4 km"}</strong>
        </div>
        <div className="fm-stat">
          <span className="fm-meta">{c.avgPace}</span>
          <strong className="fm-figure">5:40 /km</strong>
        </div>
        <div className="fm-stat">
          <span className="fm-meta">{c.avgHr}</span>
          <strong className="fm-figure">148 bpm</strong>
        </div>
      </div>

      <div className="fm-chart-card">
        <div className="fm-chart-head">
          <span className="fm-chart-title">{c.activeWeek}</span>
          <span className="fm-meta">{c.totalMin}</span>
        </div>
        <div className="fm-bars-week" aria-hidden="true">
          {c.days.map((d, i) => (
            <div key={d} className="fm-bar-col">
              <div className="fm-bar-track">
                <span className={`fm-bar-stick ${heights[i]}`} />
              </div>
              <span className="fm-meta">{d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WatchSyncMock({
  locale = "en",
  theme = "light",
  androidCount,
  iphoneCount,
}: MockProps & { androidCount: string; iphoneCount: string }) {
  const c = MOCK_COPY[locale];
  return (
    <div className={`fm-wrap fm-${theme} fm-wear-wrap`}>
      <div className="fm-head">
        <div>
          <span className="fm-title">{c.wearTitle(androidCount)}</span>
          <span className="fm-sub">{c.wearSub(iphoneCount)}</span>
        </div>
        <span className="fm-badge fm-badge-good">{c.directSync}</span>
      </div>

      <div className="fm-wear-flow">
        <div className="fm-brand-stack" aria-label="Supported wearable brands">
          <div className="fm-brand-pill">
            <svg className="fm-brand-mark" viewBox="0 0 20 20" aria-hidden="true">
              <polygon points="10,3 18,16 2,16" fill="#2b6cb0" />
            </svg>
            <span className="fm-brand-word">GARMIN</span>
          </div>
          <div className="fm-brand-pill">
            <svg className="fm-brand-mark" viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7" fill="none" stroke="#d06a3d" strokeWidth="2.6" />
              <circle cx="10" cy="10" r="2.2" fill="#d06a3d" />
            </svg>
            <span className="fm-brand-word">AMAZFIT</span>
          </div>
          <div className="fm-brand-pill">
            <svg className="fm-brand-mark" viewBox="0 0 20 20" aria-hidden="true">
              <path
                d="M10 15 C6 13 4 9 6 6 C8 8 9 11 10 15 Z M10 15 C14 13 16 9 14 6 C12 8 11 11 10 15 Z M10 14 C8.5 10 8.5 6 10 3.5 C11.5 6 11.5 10 10 14 Z"
                fill="#c94a70"
              />
            </svg>
            <span className="fm-brand-word">HUAWEI</span>
          </div>
          <div className="fm-brand-pill">
            <span className="fm-mi-mark" aria-hidden="true">
              mi
            </span>
            <span className="fm-brand-word">XIAOMI</span>
          </div>
          <span className="fm-brand-more">{c.wearMore}</span>
        </div>

        <div className="fm-stream">
          <div className="fm-stream-lane">
            <span className="fm-stream-rail" aria-hidden="true" />
            <div className="fm-stream-pill">
              <span className="fm-dot fm-dot-sleep" />
              <span>{c.sleep}</span>
              <strong>8h 12m</strong>
              <span className="fm-stream-arrow" aria-hidden="true">
                →
              </span>
            </div>
          </div>
          <div className="fm-stream-lane">
            <span className="fm-stream-rail" aria-hidden="true" />
            <div className="fm-stream-pill">
              <span className="fm-dot fm-dot-heart" />
              <span>{c.heartRate}</span>
              <strong>62 bpm</strong>
              <span className="fm-stream-arrow" aria-hidden="true">
                →
              </span>
            </div>
          </div>
          <div className="fm-stream-lane">
            <span className="fm-stream-rail" aria-hidden="true" />
            <div className="fm-stream-pill">
              <span className="fm-dot fm-dot-steps" />
              <span>{c.run}</span>
              <strong>{locale === "pt" ? "7,4 km" : "7.4 km"}</strong>
              <span className="fm-stream-arrow" aria-hidden="true">
                →
              </span>
            </div>
          </div>
          <div className="fm-stream-lane">
            <span className="fm-stream-rail" aria-hidden="true" />
            <div className="fm-stream-pill">
              <span className="fm-dot fm-dot-weight" />
              <span>{c.weight}</span>
              <strong>{locale === "pt" ? "70,0 kg" : "70.0 kg"}</strong>
              <span className="fm-stream-arrow" aria-hidden="true">
                →
              </span>
            </div>
          </div>
        </div>

        <div className="fm-hub-card">
          <img className="fm-hub-icon" src="/favicon.svg" alt="" width={44} height={44} />
          <strong className="fm-hub-name">OpenValens</strong>
          <span className="fm-meta">{c.privateRecord}</span>
          <span className="fm-pill fm-pill-good">{c.euCloud}</span>
        </div>
      </div>
    </div>
  );
}
