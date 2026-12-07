import { useEffect, useRef } from 'react';

function SilentNightScene() {
  return (
    <div className="silent-night-scene">
      {/* Upper-right crescent moon & radiant Christmas Star */}
      <svg
        className="silent-night-sky"
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e2eeff" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#9ec2f5" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#9ec2f5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bethlehemHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe5a3" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#f5c96b" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f5c96b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="moonBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7df" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#dce9ff" stopOpacity="0.72" />
          </linearGradient>
          <mask id="crescentMask">
            <rect width="220" height="220" fill="black" />
            <circle cx="132" cy="86" r="24" fill="white" />
            <circle cx="142" cy="78" r="21" fill="black" />
          </mask>
        </defs>

        <circle cx="132" cy="86" r="78" fill="url(#moonHalo)" />
        <circle cx="132" cy="86" r="24" fill="url(#moonBody)" mask="url(#crescentMask)" />

        {/* Radiant Christmas / Bethlehem 4-point star */}
        <circle cx="66" cy="56" r="30" fill="url(#bethlehemHalo)" />
        <path
          d="M66 36 L68.8 53.2 L86 56 L68.8 58.8 L66 76 L63.2 58.8 L46 56 L63.2 53.2 Z"
          fill="#ffe9b3"
          fillOpacity="0.92"
        />
        <circle cx="66" cy="56" r="2.2" fill="#fff9e8" />

        {/* Accent star cluster */}
        <path
          d="M174 44 L175.3 49.7 L181 51 L175.3 52.3 L174 58 L172.7 52.3 L167 51 L172.7 49.7 Z"
          fill="#e8f2ff"
          fillOpacity="0.72"
        />
        <path
          d="M100 116 L101 120 L105 121 L101 122 L100 126 L99 122 L95 121 L99 120 Z"
          fill="#ffe7ad"
          fillOpacity="0.62"
        />
        <circle cx="168" cy="134" r="1.5" fill="#e6efff" fillOpacity="0.52" />
        <circle cx="46" cy="96" r="1.2" fill="#ffe7ad" fillOpacity="0.48" />
        <circle cx="96" cy="34" r="1.3" fill="#e6efff" fillOpacity="0.45" />
      </svg>

      {/* Bottom full-width Nordic Christmas Eve snow village panorama */}
      <svg
        className="silent-night-horizon"
        viewBox="0 0 1920 280"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="hillFar" x1="0" y1="140" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#122744" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#0a182d" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id="hillMid" x1="0" y1="168" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0d2038" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#081426" stopOpacity="0.99" />
          </linearGradient>
          <linearGradient id="hillNear" x1="0" y1="216" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#081426" />
            <stop offset="100%" stopColor="#06101e" />
          </linearGradient>
          <radialGradient id="fairyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe6a3" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f5c05b" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#f5c05b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cabinWarmGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffcf70" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#eb9b38" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#eb9b38" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe29e" stopOpacity="0.62" />
            <stop offset="45%" stopColor="#f5bc58" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#f5bc58" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Distant rolling hill */}
        <path
          d="M0 192 C280 154, 580 162, 920 184 C1260 206, 1580 156, 1920 180 L1920 280 L0 280 Z"
          fill="url(#hillFar)"
        />
        <path
          d="M0 192 C280 154, 580 162, 920 184 C1260 206, 1580 156, 1920 180"
          stroke="#8fb7ea"
          strokeOpacity="0.12"
          strokeWidth="1.2"
        />

        {/* Distant background pines (center-left & center-right) */}
        <g fill="#0e223d" fillOpacity="0.88">
          <polygon points="742,134 726,184 758,184" />
          <polygon points="742,118 729,156 755,156" />
          <polygon points="776,144 762,188 790,188" />
          <polygon points="776,128 765,162 787,162" />
          <polygon points="810,152 798,190 822,190" />

          <polygon points="1296,136 1280,188 1312,188" />
          <polygon points="1296,120 1283,160 1309,160" />
          <polygon points="1332,146 1318,192 1346,192" />
          <polygon points="1456,126 1438,186 1474,186" />
          <polygon points="1456,108 1442,154 1470,154" />
          <polygon points="1498,136 1482,188 1514,188" />
          <polygon points="1498,120 1485,158 1511,158" />
          <polygon points="1538,148 1524,190 1552,190" />
        </g>

        {/* Left grove: 3-tier pointed evergreen pines */}
        <g fill="#0c1d34" fillOpacity="0.94">
          <polygon points="62,164 40,222 84,222" />
          <polygon points="62,136 44,184 80,184" />
          <polygon points="62,114 48,154 76,154" />

          <polygon points="116,146 84,220 148,220" />
          <polygon points="116,114 91,176 141,176" />
          <polygon points="116,86 96,138 136,138" />

          <polygon points="168,166 146,220 190,220" />
          <polygon points="168,142 150,186 186,186" />
          <polygon points="168,124 154,158 182,158" />

          <polygon points="348,158 324,218 372,218" />
          <polygon points="348,132 329,180 367,180" />
          <polygon points="348,112 334,150 362,150" />

          <polygon points="396,166 376,218 416,218" />
          <polygon points="396,138 380,182 412,182" />
        </g>

        {/* Left cozy wooden cottage with chimney, smoke & glowing windows */}
        <g>
          <circle cx="250" cy="186" r="44" fill="url(#cabinWarmGlow)" />
          {/* Chimney & faint curling smoke */}
          <rect x="264" y="150" width="8" height="22" fill="#09182c" />
          <path
            d="M268 146 C265 139, 273 134, 269 126"
            stroke="#c6dcfa"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polygon points="222,178 250,154 278,178" fill="#0d2038" />
          <path
            d="M220 178 L250 152 L280 178"
            stroke="#b9d4f7"
            strokeOpacity="0.34"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="227" y="178" width="46" height="34" fill="#09182c" />
          <rect x="235" y="185" width="11" height="10" rx="1.2" fill="#ffd988" fillOpacity="0.92" />
          <line x1="240.5" y1="185" x2="240.5" y2="195" stroke="#09182c" strokeWidth="1" />
          <line x1="235" y1="190" x2="246" y2="190" stroke="#09182c" strokeWidth="1" />
          <rect x="254" y="185" width="11" height="10" rx="1.2" fill="#ffd988" fillOpacity="0.88" />
          <line x1="259.5" y1="185" x2="259.5" y2="195" stroke="#09182c" strokeWidth="1" />
          <line x1="254" y1="190" x2="265" y2="190" stroke="#09182c" strokeWidth="1" />
        </g>

        {/* Center-left vintage streetlamp & minimalist reindeer on ridge */}
        <g>
          <circle cx="540" cy="152" r="32" fill="url(#lampGlow)" />
          <ellipse cx="540" cy="212" rx="34" ry="8" fill="url(#lampGlow)" opacity="0.45" />
          <line x1="540" y1="158" x2="540" y2="218" stroke="#091629" strokeWidth="2.6" />
          <path d="M535 158 L545 158 L543 150 L537 150 Z" fill="#ffe199" fillOpacity="0.95" />
          <polygon points="534,150 540,145 546,150" fill="#091629" />
        </g>

        {/* Minimalist reindeer silhouette standing calmly on mid ridge */}
        <g fill="#09182c">
          <ellipse cx="646" cy="197" rx="12" ry="5.5" />
          <path d="M654 195 L661 182 L666 183 L660 198 Z" />
          <ellipse cx="665" cy="181" rx="5.5" ry="3.2" />
          <line x1="637" y1="201" x2="635" y2="216" stroke="#09182c" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="642" y1="201" x2="642" y2="216" stroke="#09182c" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="652" y1="201" x2="651" y2="216" stroke="#09182c" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="656" y1="201" x2="658" y2="216" stroke="#09182c" strokeWidth="2.2" strokeLinecap="round" />
          {/* Antlers */}
          <path
            d="M663 178 L660 169 M660 173 L656 171 M666 178 L668 168 M667 173 L672 171"
            stroke="#09182c"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Center Christmas village: flanking cottages, Nordic church steeple & festive tree */}
        <g>
          {/* Left village cottage */}
          <circle cx="926" cy="188" r="34" fill="url(#cabinWarmGlow)" />
          <polygon points="904,182 926,164 948,182" fill="#0d2038" />
          <path
            d="M902 182 L926 162 L950 182"
            stroke="#b9d4f7"
            strokeOpacity="0.32"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="908" y="182" width="36" height="30" fill="#09182c" />
          <rect x="921" y="189" width="10" height="9" rx="1.2" fill="#ffd988" fillOpacity="0.92" />

          {/* Nordic church steeple / bell tower */}
          <circle cx="1010" cy="166" r="48" fill="url(#cabinWarmGlow)" />
          <line x1="1010" y1="77" x2="1010" y2="85" stroke="#ffe5a3" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="1006" y1="80" x2="1014" y2="80" stroke="#ffe5a3" strokeWidth="1.4" strokeLinecap="round" />
          <polygon points="995,134 1010,84 1025,134" fill="#0c1d34" />
          <path
            d="M995 134 L1010 84 L1025 134"
            stroke="#b9d4f7"
            strokeOpacity="0.26"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="997" y="134" width="26" height="76" fill="#09182c" />
          {/* Nave */}
          <polygon points="974,174 1010,152 1046,174" fill="#0d2038" />
          <path
            d="M972 174 L1010 150 L1048 174"
            stroke="#b9d4f7"
            strokeOpacity="0.3"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="978" y="174" width="64" height="38" fill="#09182c" />
          {/* Warm glowing arched sanctuary window & side windows */}
          <path d="M1006 160 L1006 148 A4 4 0 0 1 1014 148 L1014 160 Z" fill="#ffe096" fillOpacity="0.94" />
          <path d="M986 192 L986 183 A3 3 0 0 1 992 183 L992 192 Z" fill="#ffd988" fillOpacity="0.86" />
          <path d="M1028 192 L1028 183 A3 3 0 0 1 1034 183 L1034 192 Z" fill="#ffd988" fillOpacity="0.86" />

          {/* Right village cottage */}
          <circle cx="1092" cy="186" r="34" fill="url(#cabinWarmGlow)" />
          <rect x="1102" y="162" width="6" height="16" fill="#09182c" />
          <polygon points="1070,182 1092,165 1114,182" fill="#0d2038" />
          <path
            d="M1068 182 L1092 163 L1116 182"
            stroke="#b9d4f7"
            strokeOpacity="0.32"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="1074" y="182" width="36" height="28" fill="#09182c" />
          <rect x="1081" y="188" width="9" height="8" rx="1" fill="#ffd988" fillOpacity="0.9" />
          <rect x="1095" y="188" width="9" height="8" rx="1" fill="#ffd988" fillOpacity="0.85" />

          {/* Festive village Christmas tree with golden star & fairy lights */}
          <polygon points="1175,146 1147,204 1203,204" fill="#0b1c33" />
          <polygon points="1175,120 1153,172 1197,172" fill="#0b1c33" />
          <polygon points="1175,96 1158,142 1192,142" fill="#0b1c33" />
          <circle cx="1175" cy="92" r="10" fill="url(#fairyGlow)" />
          <path
            d="M1175 86 L1176.4 90.6 L1181 92 L1176.4 93.4 L1175 98 L1173.6 93.4 L1169 92 L1173.6 90.6 Z"
            fill="#fff3c9"
          />
        </g>

        {/* Center-right vintage streetlamp */}
        <g>
          <circle cx="1380" cy="130" r="30" fill="url(#lampGlow)" />
          <ellipse cx="1380" cy="186" rx="30" ry="7" fill="url(#lampGlow)" opacity="0.4" />
          <line x1="1380" y1="136" x2="1380" y2="192" stroke="#091629" strokeWidth="2.4" />
          <path d="M1376 136 L1384 136 L1382.5 129 L1377.5 129 Z" fill="#ffe199" fillOpacity="0.95" />
          <polygon points="1375,129 1380,124.5 1385,129" fill="#091629" />
        </g>

        {/* Right cozy cabin with chimney, smoke & glowing mullioned window */}
        <g>
          <circle cx="1660" cy="182" r="46" fill="url(#cabinWarmGlow)" />
          <rect x="1675" y="146" width="8" height="22" fill="#09182c" />
          <path
            d="M1679 142 C1683 135, 1674 130, 1678 122"
            stroke="#c6dcfa"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polygon points="1632,174 1660,150 1688,174" fill="#0d2038" />
          <path
            d="M1630 174 L1660 148 L1690 174"
            stroke="#b9d4f7"
            strokeOpacity="0.34"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="1637" y="174" width="46" height="32" fill="#09182c" />
          <rect x="1653" y="181" width="14" height="12" rx="1.2" fill="#ffd988" fillOpacity="0.94" />
          <line x1="1660" y1="181" x2="1660" y2="193" stroke="#09182c" strokeWidth="1.2" />
          <line x1="1653" y1="187" x2="1667" y2="187" stroke="#09182c" strokeWidth="1.2" />
        </g>

        {/* Right evergreen grove: 3-tier pointed pines */}
        <g fill="#0c1d34" fillOpacity="0.94">
          <polygon points="1756,158 1734,210 1778,210" />
          <polygon points="1756,132 1738,176 1774,176" />
          <polygon points="1756,112 1742,148 1770,148" />

          <polygon points="1812,146 1780,212 1844,212" />
          <polygon points="1812,114 1787,174 1837,174" />
          <polygon points="1812,88 1792,138 1832,138" />

          <polygon points="1864,164 1842,212 1886,212" />
          <polygon points="1864,140 1846,182 1882,182" />
          <polygon points="1864,122 1850,156 1878,156" />
        </g>

        {/* Warm golden fairy-light glints on left grove, village Christmas tree & right grove */}
        <g>
          {/* Left pines */}
          <circle cx="116" cy="86" r="7" fill="url(#fairyGlow)" />
          <circle cx="116" cy="86" r="1.5" fill="#fff1c4" />
          <circle cx="109" cy="128" r="5" fill="url(#fairyGlow)" />
          <circle cx="109" cy="128" r="1.2" fill="#ffd98a" />
          <circle cx="124" cy="152" r="5" fill="url(#fairyGlow)" />
          <circle cx="124" cy="152" r="1.2" fill="#ffd98a" />
          <circle cx="64" cy="144" r="4.5" fill="url(#fairyGlow)" />
          <circle cx="64" cy="144" r="1.1" fill="#ffd98a" />
          <circle cx="348" cy="146" r="4.5" fill="url(#fairyGlow)" />
          <circle cx="348" cy="146" r="1.1" fill="#ffd98a" />

          {/* Village Christmas tree */}
          <circle cx="1170" cy="124" r="5" fill="url(#fairyGlow)" />
          <circle cx="1170" cy="124" r="1.3" fill="#fff1c4" />
          <circle cx="1182" cy="136" r="5" fill="url(#fairyGlow)" />
          <circle cx="1182" cy="136" r="1.2" fill="#ffd98a" />
          <circle cx="1166" cy="156" r="5" fill="url(#fairyGlow)" />
          <circle cx="1166" cy="156" r="1.2" fill="#ffd98a" />
          <circle cx="1186" cy="166" r="5" fill="url(#fairyGlow)" />
          <circle cx="1186" cy="166" r="1.3" fill="#fff1c4" />
          <circle cx="1160" cy="184" r="4.5" fill="url(#fairyGlow)" />
          <circle cx="1160" cy="184" r="1.2" fill="#ffd98a" />
          <circle cx="1190" cy="188" r="4.5" fill="url(#fairyGlow)" />
          <circle cx="1190" cy="188" r="1.2" fill="#ffd98a" />

          {/* Right pines */}
          <circle cx="1812" cy="88" r="7" fill="url(#fairyGlow)" />
          <circle cx="1812" cy="88" r="1.5" fill="#fff1c4" />
          <circle cx="1804" cy="130" r="5" fill="url(#fairyGlow)" />
          <circle cx="1804" cy="130" r="1.2" fill="#ffd98a" />
          <circle cx="1820" cy="156" r="5" fill="url(#fairyGlow)" />
          <circle cx="1820" cy="156" r="1.2" fill="#ffd98a" />
          <circle cx="1756" cy="144" r="4.5" fill="url(#fairyGlow)" />
          <circle cx="1756" cy="144" r="1.1" fill="#ffd98a" />
          <circle cx="1864" cy="152" r="4.5" fill="url(#fairyGlow)" />
          <circle cx="1864" cy="152" r="1.1" fill="#ffd98a" />
        </g>

        {/* Mid snow hill */}
        <path
          d="M0 218 C340 188, 680 226, 1040 196 C1380 168, 1660 202, 1920 194 L1920 280 L0 280 Z"
          fill="url(#hillMid)"
        />
        <path
          d="M0 218 C340 188, 680 226, 1040 196 C1380 168, 1660 202, 1920 194"
          stroke="#a9cbf7"
          strokeOpacity="0.2"
          strokeWidth="1.6"
        />

        {/* Foreground ridge */}
        <path
          d="M0 244 C420 222, 820 254, 1240 232 C1520 218, 1740 238, 1920 230 L1920 280 L0 280 Z"
          fill="url(#hillNear)"
        />
        <path
          d="M0 244 C420 222, 820 254, 1240 232 C1520 218, 1740 238, 1920 230"
          stroke="#89b1e3"
          strokeOpacity="0.11"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function NewYearScene() {
  return (
    <div className="silent-night-scene">
      {/* Upper-right soft starlight moon, golden stars & floating sky lanterns */}
      <svg
        className="silent-night-sky"
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="nyMoonHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe7b0" stopOpacity="0.24" />
            <stop offset="55%" stopColor="#f0cf85" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#f0cf85" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nySkyLanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffca72" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#e86c4e" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#e86c4e" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="136" cy="82" r="74" fill="url(#nyMoonHalo)" />
        <circle cx="136" cy="82" r="20" fill="#fff2cc" fillOpacity="0.82" />

        {/* 4-point golden stars */}
        <path
          d="M64 46 L66.2 53.8 L74 56 L66.2 58.2 L64 66 L61.8 58.2 L54 56 L61.8 53.8 Z"
          fill="#ffe6a3"
          fillOpacity="0.88"
        />
        <path
          d="M178 44 L179.2 48.8 L184 50 L179.2 51.2 L178 56 L176.8 51.2 L172 50 L176.8 48.8 Z"
          fill="#ffe6a3"
          fillOpacity="0.7"
        />

        {/* Delicate floating sky lanterns (孔明灯) */}
        <g>
          <circle cx="82" cy="112" r="18" fill="url(#nySkyLanternGlow)" />
          <path d="M77 104 L87 104 L85 117 L79 117 Z" fill="#ff9e66" fillOpacity="0.88" />
          <rect x="80" y="114" width="4" height="3" fill="#fff2c4" />

          <circle cx="164" cy="144" r="14" fill="url(#nySkyLanternGlow)" />
          <path d="M160 138 L168 138 L166.5 148 L161.5 148 Z" fill="#ffb673" fillOpacity="0.82" />
          <rect x="162.5" y="145.5" width="3" height="2.5" fill="#fff2c4" />
        </g>
      </svg>

      {/* Bottom full-width festive New Year waterfront town, pagoda & lantern promenade */}
      <svg
        className="silent-night-horizon"
        viewBox="0 0 1920 280"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="nyHillFar" x1="0" y1="140" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#11193b" stopOpacity="0.76" />
            <stop offset="100%" stopColor="#090e26" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id="nyHillMid" x1="0" y1="168" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b112a" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#070b1d" stopOpacity="0.99" />
          </linearGradient>
          <linearGradient id="nyHillNear" x1="0" y1="216" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#060a1a" />
            <stop offset="100%" stopColor="#050814" />
          </linearGradient>
          <radialGradient id="nyLanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff9f68" stopOpacity="0.78" />
            <stop offset="45%" stopColor="#e85b48" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#e85b48" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nyWarmGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd782" stopOpacity="0.5" />
            <stop offset="55%" stopColor="#f09b48" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#f09b48" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nySparkGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe7a6" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#f5bc58" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#f5bc58" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Distant hills */}
        <path
          d="M0 194 C300 156, 620 166, 960 186 C1280 206, 1600 158, 1920 182 L1920 280 L0 280 Z"
          fill="url(#nyHillFar)"
        />
        <path
          d="M0 194 C300 156, 620 166, 960 186 C1280 206, 1600 158, 1920 182"
          stroke="#f0cf85"
          strokeOpacity="0.13"
          strokeWidth="1.2"
        />

        {/* Rising sky lanterns across the mid sky */}
        <g>
          <circle cx="515" cy="128" r="16" fill="url(#nyLanternGlow)" />
          <path d="M511 122 L519 122 L517.8 131 L512.2 131 Z" fill="#ffb06b" fillOpacity="0.9" />
          <circle cx="515" cy="129" r="1.4" fill="#fff3c9" />

          <circle cx="718" cy="108" r="14" fill="url(#nyLanternGlow)" />
          <path d="M714.5 103 L721.5 103 L720.5 111 L715.5 111 Z" fill="#ff9e66" fillOpacity="0.88" />

          <circle cx="792" cy="136" r="12" fill="url(#nyLanternGlow)" />
          <path d="M789 131.5 L795 131.5 L794 138.5 L790 138.5 Z" fill="#ffc278" fillOpacity="0.84" />

          <circle cx="1325" cy="114" r="16" fill="url(#nyLanternGlow)" />
          <path d="M1321 108 L1329 108 L1327.8 117 L1322.2 117 Z" fill="#ffb06b" fillOpacity="0.9" />

          <circle cx="1478" cy="96" r="13" fill="url(#nyLanternGlow)" />
          <path d="M1475 91 L1481 91 L1480 98.5 L1476 98.5 Z" fill="#ff9e66" fillOpacity="0.84" />
        </g>

        {/* Left festive town & upturned-eave pavilion (x = 40..440) */}
        <g>
          {/* Upturned pavilion */}
          <circle cx="120" cy="186" r="46" fill="url(#nyWarmGlow)" />
          <path d="M68 172 Q120 156 120 134 Q120 156 172 172 Z" fill="#0b112a" />
          <path d="M66 172 Q120 156 174 172" stroke="#f0cf85" strokeOpacity="0.34" strokeWidth="1.5" />
          <rect x="82" y="172" width="10" height="44" fill="#070c1f" />
          <rect x="148" y="172" width="10" height="44" fill="#070c1f" />
          <rect x="92" y="176" width="56" height="36" fill="#080e24" />
          <rect x="104" y="182" width="32" height="14" rx="1.5" fill="#ffd988" fillOpacity="0.9" />
          <line x1="120" y1="182" x2="120" y2="196" stroke="#080e24" strokeWidth="1.4" />
          {/* Hanging red-gold lanterns */}
          <circle cx="74" cy="182" r="13" fill="url(#nyLanternGlow)" />
          <ellipse cx="74" cy="182" rx="4.2" ry="5.5" fill="#e85848" />
          <rect x="72" y="176" width="4" height="1.5" fill="#ffd988" />
          <circle cx="166" cy="182" r="13" fill="url(#nyLanternGlow)" />
          <ellipse cx="166" cy="182" rx="4.2" ry="5.5" fill="#e85848" />
          <rect x="164" y="176" width="4" height="1.5" fill="#ffd988" />

          {/* Left town houses */}
          <circle cx="268" cy="184" r="42" fill="url(#nyWarmGlow)" />
          <path d="M210 176 Q266 164 266 150 Q266 164 322 176 Z" fill="#0b112a" />
          <path d="M208 176 Q266 164 324 176" stroke="#f0cf85" strokeOpacity="0.3" strokeWidth="1.4" />
          <rect x="218" y="176" width="96" height="38" fill="#070c1f" />
          <rect x="232" y="184" width="14" height="11" rx="1" fill="#ffd988" fillOpacity="0.92" />
          <rect x="258" y="184" width="14" height="11" rx="1" fill="#ffd988" fillOpacity="0.88" />
          <rect x="284" y="184" width="14" height="11" rx="1" fill="#ffd988" fillOpacity="0.92" />
          <circle cx="216" cy="186" r="11" fill="url(#nyLanternGlow)" />
          <ellipse cx="216" cy="186" rx="3.8" ry="5" fill="#e85848" />
          <circle cx="316" cy="186" r="11" fill="url(#nyLanternGlow)" />
          <ellipse cx="316" cy="186" rx="3.8" ry="5" fill="#e85848" />

          {/* Small eave house & draped festoon string */}
          <path d="M348 184 Q386 174 386 162 Q386 174 424 184 Z" fill="#0b112a" />
          <rect x="354" y="184" width="64" height="32" fill="#070c1f" />
          <rect x="374" y="191" width="12" height="9" rx="1" fill="#ffd988" fillOpacity="0.86" />
          <path d="M174 176 Q200 189 216 178" stroke="#ffd988" strokeOpacity="0.35" strokeWidth="1" />
          <path d="M316 178 Q336 190 354 184" stroke="#ffd988" strokeOpacity="0.35" strokeWidth="1" />
          <circle cx="195" cy="183" r="4" fill="url(#nySparkGlow)" />
          <circle cx="195" cy="183" r="1.2" fill="#ffe7a6" />
          <circle cx="335" cy="184" r="4" fill="url(#nySparkGlow)" />
          <circle cx="335" cy="184" r="1.2" fill="#ffe7a6" />
        </g>

        {/* Center-left arched stone bridge with glowing red-gold lantern posts (x = 560..740) */}
        <g>
          <path
            d="M556 218 L556 204 Q648 176 740 204 L740 218 L718 218 A70 36 0 0 0 578 218 Z"
            fill="#090f28"
          />
          <path
            d="M556 204 Q648 176 740 204"
            stroke="#f0cf85"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          {/* Bridge lantern posts */}
          <line x1="578" y1="184" x2="578" y2="202" stroke="#080d22" strokeWidth="2.2" />
          <circle cx="578" cy="182" r="12" fill="url(#nyLanternGlow)" />
          <ellipse cx="578" cy="182" rx="3.6" ry="4.8" fill="#eb5c4a" />
          <line x1="648" y1="172" x2="648" y2="190" stroke="#080d22" strokeWidth="2.2" />
          <circle cx="648" cy="170" r="13" fill="url(#nyLanternGlow)" />
          <ellipse cx="648" cy="170" rx="3.8" ry="5" fill="#eb5c4a" />
          <line x1="718" y1="184" x2="718" y2="202" stroke="#080d22" strokeWidth="2.2" />
          <circle cx="718" cy="182" r="12" fill="url(#nyLanternGlow)" />
          <ellipse cx="718" cy="182" rx="3.6" ry="4.8" fill="#eb5c4a" />
          {/* Soft golden shimmer under arch */}
          <ellipse cx="648" cy="216" rx="52" ry="8" fill="url(#nyWarmGlow)" opacity="0.65" />
        </g>

        {/* Center New Year 3-tier upturned pagoda & flanking lantern houses (x = 870..1240) */}
        <g>
          {/* Left flanking festive house */}
          <circle cx="916" cy="188" r="36" fill="url(#nyWarmGlow)" />
          <path d="M876 182 Q916 170 916 158 Q916 170 956 182 Z" fill="#0b112a" />
          <path d="M874 182 Q916 170 958 182" stroke="#f0cf85" strokeOpacity="0.32" strokeWidth="1.5" />
          <rect x="882" y="182" width="68" height="30" fill="#070c1f" />
          <rect x="896" y="189" width="12" height="9" rx="1" fill="#ffd988" fillOpacity="0.92" />
          <rect x="922" y="189" width="12" height="9" rx="1" fill="#ffd988" fillOpacity="0.88" />
          <circle cx="880" cy="191" r="10" fill="url(#nyLanternGlow)" />
          <ellipse cx="880" cy="191" rx="3.4" ry="4.4" fill="#e85848" />
          <circle cx="952" cy="191" r="10" fill="url(#nyLanternGlow)" />
          <ellipse cx="952" cy="191" rx="3.4" ry="4.4" fill="#e85848" />

          {/* Slender 3-tier New Year pagoda (spire at y = 82) */}
          <circle cx="1010" cy="158" r="56" fill="url(#nyWarmGlow)" />
          <line x1="1010" y1="80" x2="1010" y2="96" stroke="#f5d58d" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="1010" cy="80" r="2.2" fill="#ffe9ad" />

          {/* Tier 3 (top) */}
          <path d="M982 118 Q1010 105 1010 95 Q1010 105 1038 118 Z" fill="#0b112a" />
          <path d="M980 118 Q1010 105 1040 118" stroke="#f0cf85" strokeOpacity="0.4" strokeWidth="1.4" />
          <rect x="992" y="118" width="36" height="22" fill="#070c1f" />
          <rect x="1005" y="123" width="10" height="10" rx="1" fill="#ffe096" fillOpacity="0.94" />

          {/* Tier 2 (middle) */}
          <path d="M972 150 Q1010 136 1048 150 Z" fill="#0b112a" />
          <path d="M970 150 Q1010 136 1050 150" stroke="#f0cf85" strokeOpacity="0.38" strokeWidth="1.5" />
          <rect x="986" y="150" width="48" height="24" fill="#070c1f" />
          <rect x="998" y="156" width="9" height="10" rx="1" fill="#ffd988" fillOpacity="0.9" />
          <rect x="1013" y="156" width="9" height="10" rx="1" fill="#ffd988" fillOpacity="0.9" />

          {/* Tier 1 (base) */}
          <path d="M962 182 Q1010 166 1058 182 Z" fill="#0b112a" />
          <path d="M960 182 Q1010 166 1060 182" stroke="#f0cf85" strokeOpacity="0.36" strokeWidth="1.6" />
          <rect x="978" y="182" width="64" height="30" fill="#070c1f" />
          <path d="M1004 206 L1004 192 A6 6 0 0 1 1016 192 L1016 206 Z" fill="#ffe096" fillOpacity="0.94" />

          {/* Pagoda corner lanterns */}
          <circle cx="974" cy="158" r="9" fill="url(#nyLanternGlow)" />
          <ellipse cx="974" cy="158" rx="3" ry="4" fill="#e85848" />
          <circle cx="1046" cy="158" r="9" fill="url(#nyLanternGlow)" />
          <ellipse cx="1046" cy="158" rx="3" ry="4" fill="#e85848" />

          {/* Right flanking festive house */}
          <circle cx="1110" cy="186" r="38" fill="url(#nyWarmGlow)" />
          <path d="M1070 180 Q1110 168 1110 156 Q1110 168 1150 180 Z" fill="#0b112a" />
          <path d="M1068 180 Q1110 168 1152 180" stroke="#f0cf85" strokeOpacity="0.32" strokeWidth="1.5" />
          <rect x="1076" y="180" width="68" height="30" fill="#070c1f" />
          <rect x="1090" y="187" width="12" height="9" rx="1" fill="#ffd988" fillOpacity="0.92" />
          <rect x="1116" y="187" width="12" height="9" rx="1" fill="#ffd988" fillOpacity="0.88" />
          <circle cx="1074" cy="189" r="10" fill="url(#nyLanternGlow)" />
          <ellipse cx="1074" cy="189" rx="3.4" ry="4.4" fill="#e85848" />
          <circle cx="1146" cy="189" r="10" fill="url(#nyLanternGlow)" />
          <ellipse cx="1146" cy="189" rx="3.4" ry="4.4" fill="#e85848" />
        </g>

        {/* Center-right festive lantern promenade (x = 1240..1550) */}
        <g>
          {/* Draped festoon arcs */}
          <path d="M1240 166 Q1315 184 1390 162" stroke="#ffd988" strokeOpacity="0.4" strokeWidth="1.2" />
          <path d="M1390 162 Q1465 182 1540 168" stroke="#ffd988" strokeOpacity="0.4" strokeWidth="1.2" />

          {/* Lantern poles */}
          <line x1="1240" y1="164" x2="1240" y2="206" stroke="#080d22" strokeWidth="2.4" />
          <line x1="1390" y1="160" x2="1390" y2="202" stroke="#080d22" strokeWidth="2.4" />
          <line x1="1540" y1="166" x2="1540" y2="206" stroke="#080d22" strokeWidth="2.4" />

          {/* Glowing promenade lanterns */}
          <circle cx="1240" cy="170" r="14" fill="url(#nyLanternGlow)" />
          <ellipse cx="1240" cy="170" rx="4.2" ry="5.4" fill="#eb5c4a" />
          <circle cx="1315" cy="175" r="11" fill="url(#nyLanternGlow)" />
          <ellipse cx="1315" cy="175" rx="3.5" ry="4.6" fill="#ff9e66" />
          <circle cx="1390" cy="166" r="14" fill="url(#nyLanternGlow)" />
          <ellipse cx="1390" cy="166" rx="4.2" ry="5.4" fill="#eb5c4a" />
          <circle cx="1465" cy="174" r="11" fill="url(#nyLanternGlow)" />
          <ellipse cx="1465" cy="174" rx="3.5" ry="4.6" fill="#ff9e66" />
          <circle cx="1540" cy="172" r="14" fill="url(#nyLanternGlow)" />
          <ellipse cx="1540" cy="172" rx="4.2" ry="5.4" fill="#eb5c4a" />
        </g>

        {/* Right festive upturned pavilion & skyline (x = 1580..1890) */}
        <g>
          <circle cx="1668" cy="180" r="46" fill="url(#nyWarmGlow)" />
          <path d="M1616 168 Q1668 152 1668 130 Q1668 152 1720 168 Z" fill="#0b112a" />
          <path d="M1614 168 Q1668 152 1722 168" stroke="#f0cf85" strokeOpacity="0.34" strokeWidth="1.5" />
          <rect x="1632" y="168" width="72" height="38" fill="#070c1f" />
          <rect x="1654" y="176" width="28" height="14" rx="1.5" fill="#ffd988" fillOpacity="0.92" />
          <line x1="1668" y1="176" x2="1668" y2="190" stroke="#070c1f" strokeWidth="1.4" />
          <circle cx="1622" cy="178" r="12" fill="url(#nyLanternGlow)" />
          <ellipse cx="1622" cy="178" rx="4" ry="5.2" fill="#e85848" />
          <circle cx="1714" cy="178" r="12" fill="url(#nyLanternGlow)" />
          <ellipse cx="1714" cy="178" rx="4" ry="5.2" fill="#e85848" />

          {/* Far right town silhouette */}
          <circle cx="1808" cy="184" r="40" fill="url(#nyWarmGlow)" />
          <path d="M1746 176 Q1808 162 1808 146 Q1808 162 1870 176 Z" fill="#0b112a" />
          <path d="M1744 176 Q1808 162 1872 176" stroke="#f0cf85" strokeOpacity="0.3" strokeWidth="1.4" />
          <rect x="1754" y="176" width="108" height="36" fill="#070c1f" />
          <rect x="1772" y="184" width="13" height="10" rx="1" fill="#ffd988" fillOpacity="0.9" />
          <rect x="1802" y="184" width="13" height="10" rx="1" fill="#ffd988" fillOpacity="0.88" />
          <rect x="1832" y="184" width="13" height="10" rx="1" fill="#ffd988" fillOpacity="0.9" />
          <circle cx="1752" cy="186" r="11" fill="url(#nyLanternGlow)" />
          <ellipse cx="1752" cy="186" rx="3.6" ry="4.8" fill="#e85848" />
          <circle cx="1864" cy="186" r="11" fill="url(#nyLanternGlow)" />
          <ellipse cx="1864" cy="186" rx="3.6" ry="4.8" fill="#e85848" />
        </g>

        {/* Mid ridge */}
        <path
          d="M0 218 C340 190, 680 224, 1040 198 C1380 172, 1660 202, 1920 194 L1920 280 L0 280 Z"
          fill="url(#nyHillMid)"
        />
        <path
          d="M0 218 C340 190, 680 224, 1040 198 C1380 172, 1660 202, 1920 194"
          stroke="#f0cf85"
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />

        {/* Faint warm water/plaza reflections */}
        <g opacity="0.45">
          <ellipse cx="268" cy="240" rx="56" ry="4" fill="url(#nyWarmGlow)" />
          <ellipse cx="648" cy="242" rx="64" ry="4.5" fill="url(#nyLanternGlow)" />
          <ellipse cx="1010" cy="238" rx="76" ry="5" fill="url(#nyWarmGlow)" />
          <ellipse cx="1390" cy="232" rx="68" ry="4" fill="url(#nyLanternGlow)" />
          <ellipse cx="1668" cy="236" rx="54" ry="4" fill="url(#nyWarmGlow)" />
        </g>

        {/* Foreground ridge */}
        <path
          d="M0 246 C420 224, 820 254, 1240 232 C1520 218, 1740 238, 1920 230 L1920 280 L0 280 Z"
          fill="url(#nyHillNear)"
        />
        <path
          d="M0 246 C420 224, 820 254, 1240 232 C1520 218, 1740 238, 1920 230"
          stroke="#d6b269"
          strokeOpacity="0.12"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function drawFourPointStar(ctx, x, y, size, alpha, warm) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 2.4);
  if (warm) {
    halo.addColorStop(0, `rgba(255, 238, 190, ${(alpha * 0.55).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255, 224, 150, 0)');
  } else {
    halo.addColorStop(0, `rgba(226, 240, 255, ${(alpha * 0.5).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(200, 225, 255, 0)');
  }

  ctx.beginPath();
  ctx.arc(x, y, size * 2.4, 0, Math.PI * 2);
  ctx.fillStyle = halo;
  ctx.fill();

  const inner = size * 0.2;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + inner, y - inner);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x + inner, y + inner);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - inner, y + inner);
  ctx.lineTo(x - size, y);
  ctx.lineTo(x - inner, y - inner);
  ctx.closePath();
  ctx.fillStyle = warm
    ? `rgba(255, 236, 184, ${alpha.toFixed(3)})`
    : `rgba(236, 245, 255, ${alpha.toFixed(3)})`;
  ctx.fill();
}

const FIREWORK_PALETTES = [
  '255, 226, 154', // Champagne Gold
  '255, 122, 112', // Festive Coral-Red
  '255, 185, 116', // Warm Tangerine-Gold
  '156, 232, 226', // Aurora Teal-Gold
];

function createFirework(width, height, initialAge = 0) {
  const rgb = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
  const sparkCount = 24 + Math.floor(Math.random() * 7);
  const baseRadius = 56 + Math.random() * 44;
  const duration = 1.85 + Math.random() * 0.55;
  const delay = 0.65 + Math.random() * 1.1;

  const sparks = Array.from({ length: sparkCount }, (_, i) => {
    const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.16;
    const speedScale = 0.72 + Math.random() * 0.42;
    return {
      angle,
      speedScale,
      size: 1.4 + Math.random() * 1.2,
    };
  });

  return {
    x: width * (0.1 + Math.random() * 0.8),
    y: height * (0.12 + Math.random() * 0.36),
    rgb,
    baseRadius,
    duration,
    cooldown: duration + delay,
    age: initialAge,
    sparks,
  };
}

function drawFireworkBurst(ctx, fw) {
  if (fw.age < 0 || fw.age > fw.duration) return;
  const progress = fw.age / fw.duration;
  const ease = 1 - Math.pow(1 - progress, 2.6);
  const fade = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
  const peakAlpha = Math.max(0, Math.min(1, fade)) * 0.76;
  if (peakAlpha <= 0.01) return;

  // Soft initial flash halo
  if (progress < 0.35) {
    const haloAlpha = (1 - progress / 0.35) * 0.38;
    const haloR = fw.baseRadius * (0.28 + progress * 0.9);
    const halo = ctx.createRadialGradient(fw.x, fw.y, 0, fw.x, fw.y, haloR);
    halo.addColorStop(0, `rgba(${fw.rgb}, ${haloAlpha.toFixed(3)})`);
    halo.addColorStop(1, `rgba(${fw.rgb}, 0)`);
    ctx.beginPath();
    ctx.arc(fw.x, fw.y, haloR, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();
  }

  const gravity = 28 * progress * progress;
  const prevProgress = Math.max(0, progress - 0.06);
  const prevEase = 1 - Math.pow(1 - prevProgress, 2.6);
  const prevGravity = 28 * prevProgress * prevProgress;

  for (const sp of fw.sparks) {
    const dist = fw.baseRadius * sp.speedScale * ease;
    const prevDist = fw.baseRadius * sp.speedScale * prevEase;
    const x = fw.x + Math.cos(sp.angle) * dist;
    const y = fw.y + Math.sin(sp.angle) * dist + gravity;
    const px = fw.x + Math.cos(sp.angle) * prevDist;
    const py = fw.y + Math.sin(sp.angle) * prevDist + prevGravity;

    // Short glowing trail segment
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x, y);
    ctx.strokeStyle = `rgba(${fw.rgb}, ${(peakAlpha * 0.55).toFixed(3)})`;
    ctx.lineWidth = sp.size * 0.85;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Bright spark tip
    ctx.beginPath();
    ctx.arc(x, y, sp.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${fw.rgb}, ${peakAlpha.toFixed(3)})`;
    ctx.fill();
  }
}

export default function AmbientCanvas({ theme = 'christmas' }) {
  const canvasRef = useRef(null);
  const isNewYear = theme === 'newyear';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stars = Array.from({ length: isNewYear ? 60 : 85 }, () => ({
      x: Math.random() * width,
      y: Math.pow(Math.random(), 1.35) * height * (isNewYear ? 0.6 : 0.65),
      r: Math.random() * 1.25 + 0.55,
      baseAlpha: Math.random() * 0.43 + 0.22,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 1.1 + 0.6,
      warm: isNewYear ? Math.random() < 0.65 : Math.random() < 0.36,
    }));

    const sparkleStars = Array.from({ length: isNewYear ? 8 : 10 }, () => ({
      x: width * (0.06 + Math.random() * 0.88),
      y: height * (0.06 + Math.random() * 0.49),
      size: Math.random() * 4.2 + 4.4,
      baseAlpha: Math.random() * 0.3 + 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.9 + 0.7,
      warm: isNewYear ? true : Math.random() < 0.55,
    }));

    const fireworks = isNewYear
      ? reducedMotion
        ? [
            { ...createFirework(width, height, 0.7), x: width * 0.22, y: height * 0.24 },
            { ...createFirework(width, height, 0.95), x: width * 0.62, y: height * 0.18 },
            { ...createFirework(width, height, 0.55), x: width * 0.84, y: height * 0.34 },
          ]
        : [
            createFirework(width, height, 0.2),
            createFirework(width, height, -0.7),
            createFirework(width, height, -1.5),
            createFirework(width, height, -2.3),
          ]
      : [];

    // 3 gentle depth tiers for soft bokeh snowflakes / warm starlight
    const tiers = [
      { rMin: 1.6, rMax: 2.6, vyMin: 0.22, vyMax: 0.36, alphaMin: 0.14, alphaMax: 0.24 },
      { rMin: 2.8, rMax: 4.2, vyMin: 0.36, vyMax: 0.56, alphaMin: 0.22, alphaMax: 0.36 },
      { rMin: 4.4, rMax: 6.2, vyMin: 0.5, vyMax: 0.75, alphaMin: 0.28, alphaMax: 0.46 },
    ];

    const particleCount = isNewYear ? 36 : 44;
    const particles = Array.from({ length: particleCount }, (_, i) => {
      const tier = tiers[i % tiers.length];
      const r = tier.rMin + Math.random() * (tier.rMax - tier.rMin);
      const vy = tier.vyMin + Math.random() * (tier.vyMax - tier.vyMin);
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        vx: (Math.random() - 0.5) * (isNewYear ? 0.16 : 0.22),
        vy: isNewYear ? -vy * 0.85 : vy,
        alpha: tier.alphaMin + Math.random() * (tier.alphaMax - tier.alphaMin),
        phase: Math.random() * Math.PI * 2,
        sway: Math.random() * 0.22 + 0.08,
      };
    });

    let lastTime = 0;

    const drawFrame = (t, animate) => {
      ctx.clearRect(0, 0, width, height);
      const time = t * 0.001;
      const dt = lastTime ? Math.min(0.05, (t - lastTime) * 0.001) : 0.016;
      lastTime = t;

      for (const s of stars) {
        const twinkle = animate ? 0.58 + 0.42 * Math.sin(time * s.speed + s.phase) : 1;
        const alpha = (s.baseAlpha * twinkle).toFixed(3);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? `rgba(255, 231, 176, ${alpha})`
          : `rgba(232, 242, 255, ${alpha})`;
        ctx.fill();
      }

      for (const sp of sparkleStars) {
        const pulse = animate ? 0.62 + 0.38 * Math.sin(time * sp.speed + sp.phase) : 1;
        drawFourPointStar(ctx, sp.x, sp.y, sp.size, sp.baseAlpha * pulse, sp.warm);
      }

      for (let i = 0; i < fireworks.length; i++) {
        const fw = fireworks[i];
        if (animate) {
          fw.age += dt;
          if (fw.age > fw.cooldown) {
            fireworks[i] = createFirework(width, height, 0);
          }
        }
        drawFireworkBurst(ctx, fireworks[i]);
      }

      for (const p of particles) {
        if (animate) {
          p.x += p.vx + Math.sin(time * 0.8 + p.phase) * p.sway;
          p.y += p.vy;

          if (!isNewYear && p.y > height + 12) {
            p.y = -12;
            p.x = Math.random() * width;
          } else if (isNewYear && p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }

          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const pulse = animate ? 0.82 + 0.18 * Math.sin(time * 1.4 + p.phase) : 1;
        const alpha = p.alpha * pulse;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);

        if (isNewYear) {
          grad.addColorStop(0, `rgba(248, 224, 162, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(242, 206, 128, ${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(242, 206, 128, 0)');
        } else {
          grad.addColorStop(0, `rgba(244, 248, 255, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(220, 234, 255, ${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(220, 234, 255, 0)');
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    if (reducedMotion) {
      drawFrame(0, false);
    } else {
      const loop = (t) => {
        drawFrame(t, true);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isNewYear]);

  return (
    <div className="ambient-backdrop" aria-hidden="true">
      {isNewYear ? <NewYearScene /> : <SilentNightScene />}
      <canvas ref={canvasRef} className="ambient-canvas" />
    </div>
  );
}
