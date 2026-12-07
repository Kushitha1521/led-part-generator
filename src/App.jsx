
import { useRef, useState } from "react";
import { jsPDF } from "jspdf";

import {
  Zap,
  Copy,
  Check,
  RotateCcw,
  Settings2,
  Cable,
  CircleHelp,
  ChevronDown,
  Cpu,
  ScanSearch,
  Download,
} from "lucide-react";

// --------------------------------------------------
// PARAMETER CONFIGURATION
// --------------------------------------------------

const guideTypeOptions = [
  { label: "Woven Piping - Yellow", value: "WY" },
  { label: "Woven Piping - Red", value: "WR" },
  { label: "Braided Tubing - Blue", value: "BB" },
  { label: "Braided Tubing - Orange", value: "BO" },
  { label: "Woven Piping - White", value: "WW" },
  { label: "Woven Piping - Orange", value: "WO" },
  { label: "Naked Cable", value: "NC" },
];

const parameters = [
  {
    id: "fixedPart",
    number: "01",
    label: "Fixed Part",
    description: "Controller connection",
    options: [{ label: "USB", value: "USB" }],
  },
  {
    id: "guides",
    number: "02",
    label: "Number of Guides",
    description: "Select guide quantity",
    options: [
      { label: "01 Guides", value: "01" },
      { label: "02 Guides", value: "02" },
      { label: "01 Guides - Without LED", value: "03" },
      { label: "02 Guides - Without LED", value: "04" },
    ],
  },
  {
    id: "button",
    number: "03",
    label: "Push Button Type",
    description: "Button design",
    options: [
      { label: "Round", value: "R" },
      { label: "Square", value: "S" },
      { label: "No Button", value: "N" },
    ],
  },
  {
    id: "led01Color",
    number: "04",
    label: "LED01 Color",
    description: "Select LED01 color independently",
    options: [
      { label: "Red", value: "R" },
      { label: "Blue", value: "B" },
      { label: "White", value: "W" },
      { label: "Green", value: "G" },
    ],
  },
  {
    id: "led02Color",
    number: "05",
    label: "LED02 Color",
    description: "Select LED02 color independently",
    options: [
      { label: "Red", value: "R" },
      { label: "Blue", value: "B" },
      { label: "White", value: "W" },
      { label: "Green", value: "G" },
    ],
  },
  {
    id: "tubeSize",
    number: "06",
    label: "Tube Size",
    description: "Tube diameter",
    options: [
      { label: "2 mm", value: "2" },
      { label: "3 mm", value: "3" },
    ],
  },
  {
    id: "led01GuideType",
    number: "07",
    label: "LED01 Light Guide Type",
    description: "Select the construction for LED01 light guide",
    options: guideTypeOptions,
  },
  {
    id: "led02GuideType",
    number: "08",
    label: "LED02 Light Guide Type",
    description: "Select the construction for LED02 light guide",
    options: guideTypeOptions,
  },
];

const lengthParameters = [
  {
    id: "led01Wire",
    number: "09",
    label: "LED01 Wire Length",
    description: "LED01 connection wire",
    digits: 4,
    defaultValue: "150",
  },
  {
    id: "led02Wire",
    number: "10",
    label: "LED02 Wire Length",
    description: "LED02 connection wire",
    digits: 4,
    defaultValue: "180",
  },
  {
    id: "led01LightguideLength",
    number: "11",
    label: "LED01 Light Guide Length",
    description: "LED01 light guide length",
    digits: 4,
    defaultValue: "380",
  },
  {
    id: "led02LightguideLength",
    number: "12",
    label: "LED02 Light Guide Length",
    description: "LED02 light guide length",
    digits: 4,
    defaultValue: "420",
  },
  {
    id: "buttonWire",
    number: "13",
    label: "Push Button Wire Length",
    description: "Button connection wire",
    digits: 4,
    defaultValue: "260",
  },
];

const initialValues = {
  fixedPart: "USB",
  guides: "01",
  button: "R",

  led01Color: "G",
  led02Color: "G",

  tubeSize: "2",

  led01GuideType: "WY",
  led02GuideType: "WY",

  led01Wire: "150",
  led02Wire: "180",

  led01LightguideLength: "380",
  led02LightguideLength: "420",

  buttonWire: "260",
};

// --------------------------------------------------
// DISPLAY NAMES
// --------------------------------------------------

const colorNames = {
  R: "Red",
  B: "Blue",
  W: "White",
  G: "Green",
};

const guideTypeNames = {
  WY: "Woven Piping - Yellow",
  WR: "Woven Piping - Red",
  BB: "Braided Tubing - Blue",
  BO: "Braided Tubing - Orange",
  WW: "Woven Piping - White",
  WO: "Woven Piping - Orange",
  NC: "Naked Cable",
};

const buttonNames = {
  R: "Round",
  S: "Square",
  N: "No Button",
};

const tubeNames = {
  2: "2 mm",
  3: "3 mm",
};

const guideCountNames = {
  "01": "01 Guide",
  "02": "02 Guides",
  "03": "01 Guide - Without LED",
  "04": "02 Guides - Without LED",
};

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function formatNumber(value, digits = 4) {
  return String(value || "0").padStart(digits, "0").slice(-digits);
}

function isWithoutLed(guides) {
  return guides === "03" || guides === "04";
}

function isSingleGuide(guides) {
  return guides === "01" || guides === "03";
}

// --------------------------------------------------
// PART NUMBER GENERATOR
// --------------------------------------------------

function generatePartNumber(values) {
  const withoutLed = isWithoutLed(values.guides);
  const singleGuide = isSingleGuide(values.guides);

  const buttonWire =
    values.button === "N"
      ? "0000"
      : formatNumber(values.buttonWire, 4);

  return [
    // Parameters 01–08
    values.fixedPart,
    values.guides,
    values.button,

    withoutLed ? "X" : values.led01Color,
    withoutLed || singleGuide ? "X" : values.led02Color,

    withoutLed ? "X" : values.tubeSize,

    withoutLed ? "XX" : values.led01GuideType,
    withoutLed || singleGuide ? "XX" : values.led02GuideType,

    // Parameter 09: LED01 Wire Length
    formatNumber(values.led01Wire, 4),

    // Parameter 10: LED02 Wire Length
    singleGuide
      ? "XXXX"
      : formatNumber(values.led02Wire, 4),

    // Parameter 11: LED01 Light Guide Length
    withoutLed
      ? "XXXX"
      : formatNumber(values.led01LightguideLength, 4),

    // Parameter 12: LED02 Light Guide Length
    withoutLed || singleGuide
      ? "XXXX"
      : formatNumber(values.led02LightguideLength, 4),

    // Parameter 13: Push Button Wire Length
    buttonWire,
  ].join("");
}

// --------------------------------------------------
// PART NUMBER DECODER
// --------------------------------------------------

function decodePartNumber(partNumber) {
  const code = partNumber.trim().toUpperCase();

  const pattern =
    /^USB(01|02|03|04)(R|S|N)(R|B|W|G|X)(R|B|W|G|X)(2|3|X)(WY|WR|BB|BO|WW|WO|NC|XX)(WY|WR|BB|BO|WW|WO|NC|XX)(\d{4})(\d{4}|XXXX)(\d{4}|XXXX)(\d{4}|XXXX)(\d{4})$/;

  const match = code.match(pattern);

  if (!match) {
    return {
      success: false,
      message:
        "Invalid part number. Please enter a valid 33-character code.",
    };
  }

  const [
    ,
    guides,
    button,
    led01Color,
    led02Color,
    tubeSize,
    led01GuideType,
    led02GuideType,
    led01Wire,
    led02Wire,
    led01LightguideLength,
    led02LightguideLength,
    buttonWire,
  ] = match;

  const withoutLed = isWithoutLed(guides);
  const singleGuide = isSingleGuide(guides);

  // Validate configurations without LEDs.
  if (withoutLed) {
    if (
      led01Color !== "X" ||
      led02Color !== "X" ||
      tubeSize !== "X" ||
      led01GuideType !== "XX" ||
      led02GuideType !== "XX" ||
      led01LightguideLength !== "XXXX" ||
      led02LightguideLength !== "XXXX"
    ) {
      return {
        success: false,
        message:
          "Without-LED configurations require X placeholders for LED specifications and XXXX for both light-guide lengths.",
      };
    }
  } else {
    if (
      led01Color === "X" ||
      tubeSize === "X" ||
      led01GuideType === "XX" ||
      led01LightguideLength === "XXXX"
    ) {
      return {
        success: false,
        message:
          "Select valid LED01 and light-guide specifications.",
      };
    }
  }

  // Validate single-guide configurations.
  if (singleGuide) {
    if (
      led02Color !== "X" ||
      led02GuideType !== "XX" ||
      led02Wire !== "XXXX" ||
      led02LightguideLength !== "XXXX"
    ) {
      return {
        success: false,
        message:
          "Single-guide configurations require X for LED02 specifications and XXXX for LED02 wire and light-guide lengths.",
      };
    }
  }

  // Validate two-guide configurations.
  if (!singleGuide) {
    if (led02Wire === "XXXX") {
      return {
        success: false,
        message:
          "Two-guide configurations require an LED02 wire length.",
      };
    }

    if (!withoutLed) {
      if (
        led02Color === "X" ||
        led02GuideType === "XX" ||
        led02LightguideLength === "XXXX"
      ) {
        return {
          success: false,
          message:
            "Two-guide configurations require LED02 specifications and light-guide length.",
        };
      }
    }
  }

  // Validate button wire.
  if (button === "N" && buttonWire !== "0000") {
    return {
      success: false,
      message:
        "A controller without a push button must have button wire length 0000.",
    };
  }

  return {
    success: true,
    values: {
      fixedPart: "USB",
      guides,
      button,

      led01Color,
      led02Color,

      tubeSize,

      led01GuideType,
      led02GuideType,

      led01Wire,
      led02Wire,

      led01LightguideLength,
      led02LightguideLength,

      buttonWire,
    },
    message: "Part number decoded successfully.",
  };
}

// --------------------------------------------------
// SVG IMAGE CONVERSION FOR PDF
// --------------------------------------------------

async function convertSvgImagesToDataUrls(svgElement) {
  const imageElements = Array.from(
    svgElement.querySelectorAll("image")
  );

  for (const imageElement of imageElements) {
    const href =
      imageElement.getAttribute("href") ||
      imageElement.getAttributeNS(
        "http://www.w3.org/1999/xlink",
        "href"
      );

    if (!href || href.startsWith("data:")) {
      continue;
    }

    try {
      const imageUrl = new URL(href, window.location.href).href;
      const response = await fetch(imageUrl);

      if (!response.ok) {
        throw new Error(`Image request failed: ${response.status}`);
      }

      const imageBlob = await response.blob();

      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () =>
          reject(new Error("Unable to convert guide image."));

        reader.readAsDataURL(imageBlob);
      });

      imageElement.setAttribute("href", dataUrl);
      imageElement.setAttributeNS(
        "http://www.w3.org/1999/xlink",
        "xlink:href",
        dataUrl
      );
    } catch (error) {
      console.warn("Could not embed guide image in PDF:", error);

      const x = Number(imageElement.getAttribute("x") || 0);
      const y = Number(imageElement.getAttribute("y") || 0);
      const width = Number(imageElement.getAttribute("width") || 100);
      const height = Number(imageElement.getAttribute("height") || 10);

      const fallbackLine = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
      );

      fallbackLine.setAttribute("x1", x);
      fallbackLine.setAttribute("x2", x + width);
      fallbackLine.setAttribute("y1", y + height / 2);
      fallbackLine.setAttribute("y2", y + height / 2);
      fallbackLine.setAttribute("stroke", "#334155");
      fallbackLine.setAttribute("stroke-width", "5");
      fallbackLine.setAttribute("stroke-linecap", "round");

      imageElement.replaceWith(fallbackLine);
    }
  }
}

// --------------------------------------------------
// LIVE ASSEMBLY GRAPHIC
// --------------------------------------------------

function LiveAssemblyGraphic({ values, diagramRef }) {
  const noLed = isWithoutLed(values.guides);
  const singleGuide = isSingleGuide(values.guides);
  const hasButton = values.button !== "N";

  const ledColors = {
    R: "#ef4444",
    B: "#2563eb",
    W: "#f8fafc",
    G: "#22c55e",
  };

  const led01 = ledColors[values.led01Color] || "#94a3b8";
  const led02 = ledColors[values.led02Color] || "#94a3b8";

  const guideImages = {
    WY: "/images/woven-piping-yellow.jpeg",
    WR: "/images/woven-piping-red.jpeg",
    BB: "/images/braided-tubing-blue.jpeg",
    BO: "/images/braided-tubing-orange.jpeg",
    WW: "/images/woven-piping-white.jpeg",
    WO: "/images/woven-piping-orange.jpeg",
  };

  const renderGuide = (guideType, ledColor, y, index) => {
    if (guideType === "NC") {
      return (
        <g key={`guide-${index}`}>
          <path
            d={`M660 ${y} H930`}
            stroke={ledColor}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M660 ${y} H930`}
            stroke="#ffffff"
            strokeOpacity="0.55"
            strokeWidth="1"
            fill="none"
          />
        </g>
      );
    }

    const image = guideImages[guideType];

    if (!image) return null;

    return (
      <image
        key={`guide-${index}`}
        href={image}
        x="660"
        y={y - 17}
        width="270"
        height="34"
        preserveAspectRatio="none"
      />
    );
  };

  const renderLedTube = (ledColor, y, index) => (
    <g key={`led-tube-${index}`}>
      <rect
        x="575"
        y={y - 14}
        width="85"
        height="28"
        rx="4"
        fill="#e2e8f0"
        fillOpacity="0.48"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />

      <ellipse
        cx="625"
        cy={y}
        rx="20"
        ry="10"
        fill={ledColor}
        opacity="0.22"
      />

      <rect
        x="612"
        y={y - 6}
        width="25"
        height="12"
        rx="2"
        fill="#cbd5e1"
        stroke="#475569"
        strokeWidth="1"
      />

      <rect
        x="617"
        y={y - 4}
        width="15"
        height="8"
        rx="1.5"
        fill={ledColor}
        stroke="#ffffff"
        strokeWidth="0.8"
      />

      <path
        d={`M575 ${y} H612 M637 ${y} H660`}
        stroke="#111827"
        strokeWidth="3"
        fill="none"
      />
    </g>
  );

  const getGuideName = (type) => {
    return guideTypeNames[type] || "Unknown";
  };

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-blue-700">
              LIVE CONFIGURATION PREVIEW
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              LED Controller Assembly
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              The LED glow and light-guide material update with your selections.
            </p>
          </div>

          <span className="w-fit rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
            {singleGuide ? "1 Guide" : "2 Guides"}
            {noLed
              ? " · Wires only — no LEDs, tubes or guides"
              : " · LEDs inside tubes"}
          </span>
        </div>
      </div>

      <div className="bg-[#d1e8ec] px-2 py-5 sm:px-5 sm:py-7">
        <svg
          ref={diagramRef}
          viewBox="0 0 1000 460"
          role="img"
          aria-label="LED controller assembly diagram"
          className="block h-auto w-full"
        >
          <defs>
            <marker
              id="assembly-arrow"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#111827" />
            </marker>
          </defs>

          <g
            fill="#111827"
            fontFamily="Arial, sans-serif"
            fontSize="25"
          >
            <text x="95" y="70">USB Controller</text>
            <text x="315" y="70">LED Wires</text>

            {!noLed && <text x="535" y="70">Tube + SMD LED</text>}
            {!noLed && <text x="790" y="70">Light Guide</text>}

            {hasButton && (
              <text x="790" y="232" fontSize="20">
                Push Button
              </text>
            )}

            {hasButton && (
              <text x="340" y="405">
                Push Button Wire
              </text>
            )}
          </g>

          <g
            stroke="#111827"
            strokeWidth="1.6"
            fill="none"
            markerEnd="url(#assembly-arrow)"
          >
            <path d="M180 82 L205 158" />
            <path d="M390 82 L390 174" />
            {!noLed && <path d="M620 82 L620 169" />}
            {!noLed && <path d="M790 82 L790 168" />}
            {hasButton && <path d="M785 220 L770 220" />}
            {hasButton && <path d="M420 380 L420 230" />}
          </g>

          <rect
            x="70"
            y="190"
            width="55"
            height="65"
            rx="2"
            fill="#a3a3a3"
          />

          <rect
            x="125"
            y="165"
            width="205"
            height="115"
            rx="20"
            fill="#050505"
          />

          <path
            d="M330 185 H575"
            stroke="#050505"
            strokeWidth="8"
            fill="none"
          />

          {!singleGuide && (
            <path
              d="M330 265 H575"
              stroke="#050505"
              strokeWidth="8"
              fill="none"
            />
          )}

          {noLed ? (
            <>
              <path
                d="M575 185 H930"
                stroke="#050505"
                strokeWidth="8"
                fill="none"
              />

              {!singleGuide && (
                <path
                  d="M575 265 H930"
                  stroke="#050505"
                  strokeWidth="8"
                  fill="none"
                />
              )}
            </>
          ) : (
            <>
              {renderLedTube(led01, 185, 1)}
              {renderGuide(values.led01GuideType, led01, 185, 1)}

              {!singleGuide && (
                <>
                  {renderLedTube(led02, 265, 2)}
                  {renderGuide(values.led02GuideType, led02, 265, 2)}
                </>
              )}
            </>
          )}

          {hasButton && (
            <>
              <path
                d="M330 225 H710"
                stroke="#050505"
                strokeWidth="8"
                fill="none"
              />

              <rect
                x="710"
                y="195"
                width="58"
                height="60"
                rx={values.button === "R" ? "25" : "7"}
                fill="#050505"
              />

              {values.button === "S" ? (
                <path
                  d="M727 213 L750 225 L750 218 L758 234 L740 228 L740 236 Z"
                  fill="#ffffff"
                />
              ) : (
                <path
                  d="M723 215 L741 223 L741 216 L755 235 L737 228 L737 235 Z"
                  fill="#ffffff"
                />
              )}
            </>
          )}

          <g
            fontFamily="Arial, sans-serif"
            fontSize="18"
            fill="#334155"
          >
            <text x="125" y="325">USB</text>

            {noLed ? (
              <>
                <text x="575" y="325">
                  LED01 Wire: {formatNumber(values.led01Wire)} mm
                </text>

                {!singleGuide && (
                  <text x="575" y="350">
                    LED02 Wire: {formatNumber(values.led02Wire)} mm
                  </text>
                )}
              </>
            ) : (
              <>
                <text x="660" y="325">
                  LED01: {getGuideName(values.led01GuideType)}
                </text>

                <text x="660" y="350">
                  Wire: {formatNumber(values.led01Wire)} mm · Guide:{" "}
                  {formatNumber(values.led01LightguideLength)} mm
                </text>

                {!singleGuide && (
                  <>
                    <text x="660" y="375">
                      LED02: {getGuideName(values.led02GuideType)}
                    </text>

                    <text x="660" y="400">
                      Wire: {formatNumber(values.led02Wire)} mm · Guide:{" "}
                      {formatNumber(values.led02LightguideLength)} mm
                    </text>
                  </>
                )}
              </>
            )}

            {!hasButton && (
              <text x="660" y="425">
                No push button
              </text>
            )}
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:px-7">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span
            className="h-4 w-8 rounded-sm border border-slate-300"
            style={{
              backgroundColor: noLed ? "#cbd5e1" : led01,
            }}
          />

          <div>
            <p className="text-xs font-semibold text-slate-800">
              LED01 / Wire 1
            </p>

            <p className="text-xs text-slate-500">
              {noLed
                ? `Wire: ${formatNumber(values.led01Wire)} mm · No LED`
                : `${colorNames[values.led01Color]} LED · ${getGuideName(values.led01GuideType)} · Wire: ${formatNumber(values.led01Wire)} mm · Guide: ${formatNumber(values.led01LightguideLength)} mm`}
            </p>
          </div>
        </div>

        {!singleGuide && (
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span
              className="h-4 w-8 rounded-sm border border-slate-300"
              style={{
                backgroundColor: noLed ? "#cbd5e1" : led02,
              }}
            />

            <div>
              <p className="text-xs font-semibold text-slate-800">
                LED02 / Wire 2
              </p>

              <p className="text-xs text-slate-500">
                {noLed
                  ? `Wire: ${formatNumber(values.led02Wire)} mm · No LED`
                  : `${colorNames[values.led02Color]} LED · ${getGuideName(values.led02GuideType)} · Wire: ${formatNumber(values.led02Wire)} mm · Guide: ${formatNumber(values.led02LightguideLength)} mm`}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// --------------------------------------------------
// MAIN APPLICATION
// --------------------------------------------------

function App() {
  const [values, setValues] = useState(initialValues);
  const [copied, setCopied] = useState(false);

  const [decodeInput, setDecodeInput] = useState("");
  const [decodeMessage, setDecodeMessage] = useState("");
  const [decodeError, setDecodeError] = useState(false);
  const [decodedValues, setDecodedValues] = useState(null);

  const [pdfLoading, setPdfLoading] = useState(false);

  const diagramRef = useRef(null);

  const partNumber = generatePartNumber(values);

  // --------------------------------------------------
  // UPDATE CONFIGURATION
  // --------------------------------------------------

  const updateValue = (id, value) => {
    setValues((prev) => {
      const next = {
        ...prev,
        [id]: value,
      };

      if (id === "button" && value === "N") {
        next.buttonWire = "0000";
      }

      if (id === "button" && value !== "N" && prev.button === "N") {
        next.buttonWire = "260";
      }

      return next;
    });

    setCopied(false);
    setDecodeMessage("");
  };

  // --------------------------------------------------
  // RESET CONFIGURATION
  // --------------------------------------------------

  const resetConfiguration = () => {
    setValues(initialValues);
    setDecodeInput("");
    setCopied(false);
    setDecodeMessage("");
    setDecodeError(false);
    setDecodedValues(null);
  };

  // --------------------------------------------------
  // COPY PART NUMBER
  // --------------------------------------------------

  const copyPartNumber = async () => {
    try {
      await navigator.clipboard.writeText(partNumber);
      setCopied(true);
    } catch (error) {
      console.error("Clipboard error:", error);
      alert("Unable to copy the part number.");
    }
  };

  // --------------------------------------------------
  // DECODE PART NUMBER
  // --------------------------------------------------

  const handleDecode = () => {
    const result = decodePartNumber(decodeInput);

    setDecodeMessage(result.message);
    setDecodeError(!result.success);

    if (result.success) {
      setDecodedValues(result.values);
      setValues(result.values);
      setCopied(false);
    } else {
      setDecodedValues(null);
    }
  };

  // --------------------------------------------------
  // PDF GENERATION
  // --------------------------------------------------

  const downloadControllerPDF = async (config) => {
    if (!config || !diagramRef.current) {
      alert("Controller diagram is not available.");
      return;
    }

    setPdfLoading(true);

    let svgUrl = null;

    try {
      const code = generatePartNumber(config);

      const noLed = isWithoutLed(config.guides);
      const singleGuide = isSingleGuide(config.guides);
      const hasButton = config.button !== "N";

      // Clone SVG.
      const svgClone = diagramRef.current.cloneNode(true);

      svgClone.setAttribute(
        "xmlns",
        "http://www.w3.org/2000/svg"
      );

      svgClone.setAttribute("width", "1000");
      svgClone.setAttribute("height", "460");
      svgClone.setAttribute("viewBox", "0 0 1000 460");

      // Embed local guide images.
      await convertSvgImagesToDataUrls(svgClone);

      // Add background.
      const background = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect"
      );

      background.setAttribute("x", "0");
      background.setAttribute("y", "0");
      background.setAttribute("width", "1000");
      background.setAttribute("height", "460");
      background.setAttribute("fill", "#d1e8ec");

      svgClone.insertBefore(background, svgClone.firstChild);

      // Serialize SVG.
      const svgData = new XMLSerializer().serializeToString(svgClone);

      const svgBlob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8",
      });

      svgUrl = URL.createObjectURL(svgBlob);

      // Convert SVG to image.
      const image = new Image();

      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () =>
          reject(new Error("Unable to load the assembly SVG."));

        image.src = svgUrl;
      });

      // Draw SVG on canvas.
      const canvas = document.createElement("canvas");

      canvas.width = 2000;
      canvas.height = 920;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to create canvas context.");
      }

      context.fillStyle = "#d1e8ec";
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const imageData = canvas.toDataURL("image/png");

      if (!imageData || imageData === "data:,") {
        throw new Error("Unable to convert the assembly image.");
      }

      // Create PDF.
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 10;
      const imageX = margin;
      const imageY = 35;
      const imageWidth = pageWidth - margin * 2;
      const imageHeight = imageWidth * (460 / 1000);

      // Heading.
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(19);
      pdf.setTextColor(15, 35, 65);

      pdf.text(
        "LED Controller Specification",
        margin,
        16
      );

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);

      pdf.text(`Part Number: ${code}`, margin, 24);

      pdf.setDrawColor(180, 190, 205);
      pdf.line(margin, 29, pageWidth - margin, 29);

      // Assembly illustration.
      pdf.addImage(
        imageData,
        "PNG",
        imageX,
        imageY,
        imageWidth,
        imageHeight
      );

      // SVG to PDF coordinate conversion.
      const scale = imageWidth / 1000;

      const px = (x) => imageX + x * scale;
      const py = (y) => imageY + y * scale;

      // Dimension arrows.
      const drawDimension = (x1, x2, y, label) => {
        const left = px(x1);
        const right = px(x2);
        const lineY = py(y);

        pdf.setDrawColor(20, 45, 80);
        pdf.setTextColor(15, 35, 65);
        pdf.setLineWidth(0.35);

        pdf.line(left, lineY, right, lineY);

        pdf.line(left, lineY, left + 2.5, lineY - 1.5);
        pdf.line(left, lineY, left + 2.5, lineY + 1.5);

        pdf.line(right, lineY, right - 2.5, lineY - 1.5);
        pdf.line(right, lineY, right - 2.5, lineY + 1.5);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7);

        const labelWidth = pdf.getTextWidth(label);
        const labelX = (left + right - labelWidth) / 2;

        pdf.setFillColor(209, 232, 236);

        pdf.roundedRect(
          labelX - 1,
          lineY - 4.3,
          labelWidth + 2,
          4.5,
          0.8,
          0.8,
          "F"
        );

        pdf.text(label, labelX, lineY - 1);
      };

      // LED01 wire dimension.
      drawDimension(
        330,
        575,
        145,
        `LED01 Wire: ${formatNumber(config.led01Wire)} mm`
      );

      // LED02 wire dimension.
      if (!singleGuide) {
        drawDimension(
          330,
          575,
          290,
          `LED02 Wire: ${formatNumber(config.led02Wire)} mm`
        );
      }

      // LED01 and LED02 light guide dimensions.
      if (!noLed) {
        drawDimension(
          660,
          930,
          145,
          `LED01 Guide: ${formatNumber(config.led01LightguideLength)} mm`
        );

        if (!singleGuide) {
          drawDimension(
            660,
            930,
            290,
            `LED02 Guide: ${formatNumber(config.led02LightguideLength)} mm`
          );
        }
      }

      // Push Button Wire dimension.
      if (hasButton) {
        drawDimension(
          330,
          710,
          240,
          `Push Button Wire: ${formatNumber(config.buttonWire)} mm`
        );
      }

      // Configuration details.
      let detailsY = imageY + imageHeight + 13;

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.setTextColor(15, 35, 65);

      pdf.text("Configuration Details", margin, detailsY);

      detailsY += 8;

      const colorDescription = (color) =>
        color === "X"
          ? "No LED"
          : colorNames[color] || "Unknown";

      const guideDescription = (type) =>
        type === "XX"
          ? "Not applicable"
          : guideTypeNames[type] || "Unknown";

      const details = [
        ["Number of Guides", guideCountNames[config.guides]],
        ["Push Button Type", buttonNames[config.button]],

        [
          "LED01 Color",
          colorDescription(noLed ? "X" : config.led01Color),
        ],

        [
          "LED02 Color",
          colorDescription(
            noLed || singleGuide ? "X" : config.led02Color
          ),
        ],

        [
          "Tube Size",
          noLed ? "Not applicable" : tubeNames[config.tubeSize],
        ],

        [
          "LED01 Light Guide Type",
          guideDescription(noLed ? "XX" : config.led01GuideType),
        ],

        [
          "LED02 Light Guide Type",
          guideDescription(
            noLed || singleGuide ? "XX" : config.led02GuideType
          ),
        ],

        [
          "LED01 Wire Length",
          `${formatNumber(config.led01Wire)} mm`,
        ],

        [
          "LED02 Wire Length",
          singleGuide
            ? "Not applicable (XXXX)"
            : `${formatNumber(config.led02Wire)} mm`,
        ],

        [
          "LED01 Light Guide Length",
          noLed
            ? "Not applicable (XXXX)"
            : `${formatNumber(config.led01LightguideLength)} mm`,
        ],

        [
          "LED02 Light Guide Length",
          noLed || singleGuide
            ? "Not applicable (XXXX)"
            : `${formatNumber(config.led02LightguideLength)} mm`,
        ],

        [
          "Push Button Wire Length",
          hasButton
            ? `${formatNumber(config.buttonWire)} mm`
            : "Not applicable (0000 mm)",
        ],
      ];

      pdf.setFontSize(9);

      details.forEach(([label, value], index) => {
        const rowY = detailsY + index * 7;

        if (index % 2 === 0) {
          pdf.setFillColor(242, 246, 250);
          pdf.rect(margin, rowY - 4.5, 190, 7, "F");
        }

        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(90, 100, 115);
        pdf.text(label, margin + 4, rowY);

        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(25, 40, 60);
        pdf.text(String(value), 120, rowY);
      });

      const noteY = detailsY + details.length * 7 + 4;

      pdf.setFont("helvetica", "italic");
      pdf.setFontSize(7);
      pdf.setTextColor(110, 120, 130);

      pdf.text(
        "Note: The assembly illustration is for reference and is not to scale.",
        margin,
        noteY
      );

      // Footer.
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(130, 140, 150);

      pdf.text(
        "LED Controller Configuration System",
        margin,
        pageHeight - 10
      );

      pdf.text(
        "Generated Specification",
        pageWidth - margin,
        pageHeight - 10,
        { align: "right" }
      );

      pdf.save(`${code}_specification.pdf`);
    } catch (error) {
      console.error("PDF generation error:", error);

      alert(
        `Unable to generate the PDF. ${error.message || "Please check the browser console."}`
      );
    } finally {
      if (svgUrl) {
        URL.revokeObjectURL(svgUrl);
      }

      setPdfLoading(false);
    }
  };

  // --------------------------------------------------
  // CONFIGURATION SUMMARY
  // --------------------------------------------------

  const getSelectedLabel = (parameter) => {
    const noLed = isWithoutLed(values.guides);
    const singleGuide = isSingleGuide(values.guides);

    if (
      noLed &&
      [
        "led01Color",
        "led02Color",
        "tubeSize",
        "led01GuideType",
        "led02GuideType",
      ].includes(parameter.id)
    ) {
      return parameter.id.includes("GuideType")
        ? "XX (Not applicable)"
        : "X (Not applicable)";
    }

    if (
      singleGuide &&
      ["led02Color", "led02GuideType"].includes(parameter.id)
    ) {
      return parameter.id === "led02GuideType"
        ? "XX (Not applicable)"
        : "X (Not applicable)";
    }

    const selected = parameter.options.find(
      (option) => option.value === values[parameter.id]
    );

    return selected?.label || values[parameter.id];
  };

  const summary = [
    ...parameters.map((parameter) => ({
      label: parameter.label,
      value: getSelectedLabel(parameter),
    })),

    ...lengthParameters.map((parameter) => {
      const noLed = isWithoutLed(values.guides);
      const singleGuide = isSingleGuide(values.guides);

      const notApplicable =
        (parameter.id === "led02Wire" && singleGuide) ||
        (
          parameter.id === "led01LightguideLength" &&
          noLed
        ) ||
        (
          parameter.id === "led02LightguideLength" &&
          (noLed || singleGuide)
        );

      return {
        label: parameter.label,
        value: notApplicable
          ? "XXXX (Not applicable)"
          : parameter.id === "buttonWire" && values.button === "N"
            ? "0000 mm (Not applicable)"
            : `${formatNumber(values[parameter.id])} mm`,
      };
    }),
  ];

  // --------------------------------------------------
  // RENDER APPLICATION
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* HEADER */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-950 text-white">
              <Zap size={23} fill="currentColor" />
            </div>

            <div>
              <h1 className="text-base font-bold tracking-tight">
                LED Configurator
              </h1>

              <p className="text-xs text-slate-500">
                Part Number Generator & Decoder
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />

            <span className="text-xs font-medium text-emerald-700">
              Configuration Tool
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">

        {/* HERO BANNER */}

        <section className="py-6 sm:py-8">
          <div className="overflow-hidden rounded-2xl bg-blue-950">
            <div className="flex flex-col justify-center p-5 sm:p-8 md:p-10">
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-300">
                LED Controller
              </span>

              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl md:text-4xl">
                Configure.
                <br />
                Generate. Decode.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
                Configure your LED controller parameters, generate part numbers,
                and decode existing part numbers easily.
              </p>
            </div>

            <div className="w-full">
              <img
                src="/led-controller-banner.png"
                alt="LED Controller"
                className="block h-auto w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* COMPONENT CARDS */}

        <section className="pb-8">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Explore Our Components
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Discover the components used in the LED controller.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: "Light Guides",
                image: "/images/light-guide-table.jpeg",
                description: "Type of Light Guides",
              },
              {
                name: "Naked Cable",
                image: "/images/naked-cable.jpeg",
                description: "Naked cable options",
              },
              {
                name: "Woven Piping",
                image: "/images/woven-piping.jpeg",
                description: "Woven piping options",
              },
              {
                name: "Braided Tubing",
                image: "/images/braided-tubing.jpeg",
                description: "Protective braided tubing",
              },
            ].map((card) => (
              <article
                key={card.name}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={card.image}
                    alt={card.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-slate-900">
                    {card.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {card.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PAGE HEADING */}

        <section className="pb-6">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-blue-700">
            <Cpu size={15} />
            PRODUCT CONFIGURATION
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            LED Controller Part Number
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Select the required specifications or enter an existing part number
            to decode its configuration.
          </p>
        </section>

        {/* MAIN GRID */}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.65fr_1fr]">

          {/* CONFIGURATION PANEL */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Settings2 size={20} className="text-blue-700" />

                  <h3 className="text-lg font-bold text-slate-900">
                    Configure Parameters
                  </h3>
                </div>

                <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                  Select the required specifications below.
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                13 Parameters
              </span>
            </div>

            {/* DROPDOWN PARAMETERS */}

            <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
              {parameters.map((parameter) => {
                const noLedGuides = isWithoutLed(values.guides);
                const singleGuide = isSingleGuide(values.guides);

                const isLedParameter = [
                  "led01Color",
                  "led02Color",
                  "tubeSize",
                  "led01GuideType",
                  "led02GuideType",
                ].includes(parameter.id);

                const isLed02Parameter = [
                  "led02Color",
                  "led02GuideType",
                ].includes(parameter.id);

                const isDisabled =
                  (noLedGuides && isLedParameter) ||
                  (singleGuide && isLed02Parameter);

                const placeholderValue = parameter.id.includes("GuideType")
                  ? "XX"
                  : "X";

                return (
                  <div key={parameter.id}>
                    <label
                      htmlFor={parameter.id}
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <span className="text-[10px] font-bold text-slate-400">
                        {parameter.number}
                      </span>

                      {parameter.label}
                    </label>

                    <div className="relative">
                      <select
                        id={parameter.id}
                        value={
                          isDisabled
                            ? placeholderValue
                            : values[parameter.id]
                        }
                        disabled={isDisabled}
                        onChange={(event) =>
                          updateValue(parameter.id, event.target.value)
                        }
                        className={`w-full appearance-none rounded-xl border px-4 py-3 pr-10 text-sm font-medium outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50 ${
                          isDisabled
                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                            : "border-slate-200 bg-slate-50 text-slate-700 focus:bg-white"
                        }`}
                      >
                        {isDisabled ? (
                          <option value={placeholderValue}>
                            {placeholderValue} — Not applicable
                          </option>
                        ) : (
                          parameter.options.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label} ({option.value})
                            </option>
                          ))
                        )}
                      </select>

                      {!isDisabled && (
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                      )}
                    </div>

                    <p className="mt-2 text-[11px] text-slate-400">
                      {isDisabled
                        ? noLedGuides
                          ? "Disabled — no LED connected (not applicable)"
                          : "Disabled — only one guide selected (not applicable)"
                        : parameter.description}
                    </p>
                  </div>
                );
              })}

              {/* LENGTH PARAMETERS */}

              {lengthParameters.map((parameter) => {
                const noLedGuides = isWithoutLed(values.guides);
                const singleGuide = isSingleGuide(values.guides);

                const isButtonWire = parameter.id === "buttonWire";
                const isLed02Wire = parameter.id === "led02Wire";

                const isLed01Lightguide =
                  parameter.id === "led01LightguideLength";

                const isLed02Lightguide =
                  parameter.id === "led02LightguideLength";

                const isDisabled =
                  (isButtonWire && values.button === "N") ||
                  (isLed02Wire && singleGuide) ||
                  ((isLed01Lightguide || isLed02Lightguide) && noLedGuides) ||
                  (isLed02Lightguide && singleGuide);

                const isPlaceholder =
                  (isLed02Wire && singleGuide) ||
                  ((isLed01Lightguide || isLed02Lightguide) && noLedGuides) ||
                  (isLed02Lightguide && singleGuide);

                return (
                  <div key={parameter.id}>
                    <label
                      htmlFor={parameter.id}
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <span className="text-[10px] font-bold text-slate-400">
                        {parameter.number}
                      </span>

                      {parameter.label}
                    </label>

                    <div
                      className={`flex items-center rounded-xl border transition ${
                        isDisabled
                          ? "border-slate-200 bg-slate-100"
                          : "border-slate-200 bg-slate-50 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-50"
                      }`}
                    >
                      <input
                        id={parameter.id}
                        type={isPlaceholder ? "text" : "number"}
                        min="0"
                        max={10 ** parameter.digits - 1}
                        disabled={isDisabled}
                        value={
                          isDisabled
                            ? isPlaceholder
                              ? "XXXX"
                              : "0000"
                            : values[parameter.id]
                        }
                        onChange={(event) => {
                          const raw = event.target.value
                            .replace(/\D/g, "")
                            .slice(0, parameter.digits);

                          updateValue(parameter.id, raw);
                        }}
                        className="w-full min-w-0 rounded-xl bg-transparent px-4 py-3 text-sm font-medium text-slate-700 outline-none disabled:cursor-not-allowed disabled:text-slate-400"
                      />

                      <span className="pr-4 text-xs font-medium text-slate-400">
                        {isPlaceholder ? "" : "mm"}
                      </span>
                    </div>

                    <p className="mt-2 text-[11px] text-slate-400">
                      {isDisabled
                        ? isPlaceholder
                          ? "Not applicable — XXXX"
                          : "Automatically set to 0000"
                        : `${parameter.description} (${parameter.digits} digits)`}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* FORM FOOTER */}

            <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={resetConfiguration}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <RotateCcw size={14} />
                Reset Configuration
              </button>

              <p className="text-center text-xs text-slate-400 sm:text-right">
                Changes update automatically
              </p>
            </div>
          </section>

          {/* RESULT PANEL */}

          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Cable size={22} />
              </div>

              <div>
                <p className="text-[10px] font-bold tracking-[0.15em] text-slate-400">
                  GENERATED OUTPUT
                </p>

                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  Part Number
                </h3>
              </div>
            </div>

            {/* GENERATED CODE */}

            <div className="mt-6 rounded-xl border border-dashed border-blue-200 bg-blue-50/70 p-5 text-center">
              <p className="break-all text-lg font-extrabold leading-8 tracking-wide text-blue-900 sm:text-xl">
                {partNumber}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {partNumber.length} characters
              </p>
            </div>

            <button
              onClick={copyPartNumber}
              className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white transition ${
                copied
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-blue-950 hover:bg-blue-900"
              }`}
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}
              {copied ? "Copied to Clipboard" : "Copy Part Number"}
            </button>

            {/* PDF DOWNLOAD */}

            <button
              onClick={() => downloadControllerPDF(values)}
              disabled={pdfLoading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3.5 text-sm font-semibold text-blue-900 transition hover:bg-blue-50 disabled:cursor-wait disabled:opacity-60"
            >
              <Download size={17} />

              {pdfLoading
                ? "Generating PDF..."
                : "Download Specification PDF"}
            </button>

            {/* SUMMARY */}

            <div className="my-6 border-t border-slate-100" />

            <div className="mb-4 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-800">
                Configuration Summary
              </h4>

              <span className="text-xs text-slate-400">
                13 Items
              </span>
            </div>

            <div className="space-y-3.5">
              {summary.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-slate-500">
                    {item.label}
                  </span>

                  <span className="text-right text-xs font-semibold text-slate-700">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            {/* INFORMATION */}

            <div className="mt-6 flex gap-3 rounded-xl bg-slate-50 p-3.5">
              <CircleHelp
                size={16}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <p className="text-[11px] leading-5 text-slate-500">
                Verify the selected specifications before using this part
                number in production.
              </p>
            </div>
          </aside>
        </div>

        {/* LIVE ASSEMBLY GRAPHIC */}

        <LiveAssemblyGraphic
          values={values}
          diagramRef={diagramRef}
        />

        {/* PART NUMBER DECODER */}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.15em] text-blue-700">
                <ScanSearch size={16} />
                PART NUMBER ANALYSIS
              </div>

              <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Part Number Decoder
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Enter an existing LED controller part number to understand its
                specifications.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
              33 Character Format
            </span>
          </div>

          {/* DECODER INPUT */}

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={decodeInput}
              maxLength={33}
              onChange={(event) => {
                setDecodeInput(event.target.value.toUpperCase());
                setDecodeMessage("");
                setDecodeError(false);
                setDecodedValues(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleDecode();
                }
              }}
              placeholder="Enter a 33-character part number"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 font-mono text-sm uppercase outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />

            <button
              onClick={handleDecode}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-900"
            >
              <ScanSearch size={17} />
              Decode Part Number
            </button>
          </div>

          {/* DECODE STATUS */}

          {decodeMessage && (
            <div
              className={`mt-4 rounded-xl border p-4 text-sm ${
                decodeError
                  ? "border-red-100 bg-red-50 text-red-700"
                  : "border-emerald-100 bg-emerald-50 text-emerald-700"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {decodeError ? (
                  <CircleHelp size={17} />
                ) : (
                  <Check size={17} />
                )}

                {decodeMessage}
              </div>
            </div>
          )}

          {/* DECODED RESULT */}

          {decodedValues && (
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
              <div className="flex flex-col gap-3 bg-blue-950 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-blue-200">
                    DECODED PART NUMBER
                  </p>

                  <p className="mt-1 break-all font-mono text-lg font-bold tracking-wide text-white">
                    {generatePartNumber(decodedValues)}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          generatePartNumber(decodedValues)
                        );
                      } catch (error) {
                        console.error("Clipboard error:", error);
                        alert("Unable to copy the decoded part number.");
                      }
                    }}
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    <Copy size={14} />
                    Copy Code
                  </button>

                  <button
                    onClick={() => downloadControllerPDF(decodedValues)}
                    disabled={pdfLoading}
                    className="flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-blue-950 transition hover:bg-blue-100 disabled:opacity-60"
                  >
                    <Download size={14} />
                    {pdfLoading ? "Generating..." : "Download PDF"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    label: "Fixed Part",
                    value: decodedValues.fixedPart,
                  },
                  {
                    label: "Number of Guides",
                    value: guideCountNames[decodedValues.guides],
                  },
                  {
                    label: "Push Button Type",
                    value: buttonNames[decodedValues.button],
                  },
                  {
                    label: "LED01 Color",
                    value:
                      decodedValues.led01Color === "X"
                        ? "X (No LED)"
                        : `${colorNames[decodedValues.led01Color]} (${decodedValues.led01Color})`,
                  },
                  {
                    label: "LED02 Color",
                    value:
                      decodedValues.led02Color === "X"
                        ? "Not applicable (X)"
                        : `${colorNames[decodedValues.led02Color]} (${decodedValues.led02Color})`,
                  },
                  {
                    label: "Tube Size",
                    value:
                      decodedValues.tubeSize === "X"
                        ? "X (No LED)"
                        : tubeNames[decodedValues.tubeSize],
                  },
                  {
                    label: "LED01 Light Guide Type",
                    value:
                      decodedValues.led01GuideType === "XX"
                        ? "XX (Not applicable)"
                        : `${guideTypeNames[decodedValues.led01GuideType]} (${decodedValues.led01GuideType})`,
                  },
                  {
                    label: "LED02 Light Guide Type",
                    value:
                      decodedValues.led02GuideType === "XX"
                        ? "XX (Not applicable)"
                        : `${guideTypeNames[decodedValues.led02GuideType]} (${decodedValues.led02GuideType})`,
                  },
                  {
                    label: "LED01 Wire Length",
                    value: `${decodedValues.led01Wire} mm`,
                  },
                  {
                    label: "LED02 Wire Length",
                    value:
                      decodedValues.led02Wire === "XXXX"
                        ? "XXXX (Not applicable)"
                        : `${decodedValues.led02Wire} mm`,
                  },
                  {
                    label: "LED01 Light Guide Length",
                    value:
                      decodedValues.led01LightguideLength === "XXXX"
                        ? "XXXX (No LED)"
                        : `${decodedValues.led01LightguideLength} mm`,
                  },
                  {
                    label: "LED02 Light Guide Length",
                    value:
                      decodedValues.led02LightguideLength === "XXXX"
                        ? "XXXX (Not applicable)"
                        : `${decodedValues.led02LightguideLength} mm`,
                  },
                  {
                    label: "Push Button Wire Length",
                    value:
                      decodedValues.buttonWire === "0000"
                        ? "0000 mm (Not applicable)"
                        : `${decodedValues.buttonWire} mm`,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 bg-white p-4"
                  >
                    <span className="text-xs text-slate-500">
                      {item.label}
                    </span>

                    <span className="text-right text-sm font-semibold text-slate-800">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ABOUT TOOL */}

        <section className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <CircleHelp size={21} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-blue-950">
                About This Tool
              </h3>

              <p className="mt-2 text-xs leading-6 text-blue-900/75 sm:text-sm">
                This tool helps you generate LED controller part numbers and
                decode existing ones. Select your specifications or enter a
                part number to understand its configuration.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER */}

        <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>LED Controller Configuration System</p>
          <p>Engineering Part Number Generator</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
