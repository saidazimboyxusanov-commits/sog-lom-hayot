// Mehr: do'ppili kichik quyosh. Bitta chizma, holatini ilova.css boshqaradi.
let mehrSoni = 0;
const mehrRasm = () => {
  mehrSoni += 1; // har nusxaning rang id si alohida, aks holda yashirin nusxa rangni yo'qotadi
  const petal = (count, radius, path, cls) => `<g class="${cls}">${Array.from({ length: count }, (_, i) => `<path transform="rotate(${(360 / count) * i} 150 150) translate(150 ${150 - radius})" d="${path}"/>`).join("")}</g>`;
  const eye = (x) => `<g class="koz"><ellipse cx="${x}" cy="152" rx="8.5" ry="11.5" fill="#3a1608"/><circle cx="${x + 3}" cy="147.500" r="3.400" fill="#fff6df"/></g>`;
  return `<svg viewBox="0 0 300 300" aria-hidden="true">
  <defs>
    <radialGradient id="tana${mehrSoni}" cx="40%" cy="30%" r="78%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffc857"/><stop offset="1" stop-color="#e9782c"/></radialGradient>
    <radialGradient id="yolqin${mehrSoni}"><stop offset=".3" stop-color="#ffd27a" stop-opacity=".7"/><stop offset=".65" stop-color="#ff9d45" stop-opacity=".18"/><stop offset="1" stop-color="#ff9d45" stop-opacity="0"/></radialGradient>
    <linearGradient id="nur${mehrSoni}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe59a"/><stop offset="1" stop-color="#f08a34"/></linearGradient>
  </defs>
  <circle class="yolqin" cx="150" cy="150" r="150" fill="url(#yolqin${mehrSoni})"/>
  <g class="nurlar" fill="url(#nur${mehrSoni})">
    ${petal(16, 76, "M0-36C9-24 15-9 11 6H-11C-15-9-9-24 0-36Z", "uzun")}
    ${petal(16, 74, "M0-20C6-12 10-4 8 4H-8C-10-4-6-12 0-20Z", "qisqa")}
  </g>
  <g class="bosh-m">
    <circle cx="150" cy="150" r="74" fill="url(#tana${mehrSoni})"/>
    <path d="M94 128q6-22 24-34" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="108" cy="172" rx="11" ry="7" fill="#ef5a3c" opacity=".42"/><ellipse cx="192" cy="172" rx="11" ry="7" fill="#ef5a3c" opacity=".42"/>
    ${eye(124)}${eye(176)}
    <path class="jim" d="M138 172q12 11 24 0" fill="none" stroke="#3a1608" stroke-width="4.500" stroke-linecap="round"/>
    <path class="gap" d="M137 170q13 4 26 0q-1 18-13 18t-13-18Z" fill="#3a1608"/>
    <g class="doppi">
      <path fill="#10264f" d="M99 108L112 66Q150 48 188 66L201 108Q150 88 99 108Z"/>
      <path d="M99 108Q150 88 201 108" fill="none" stroke="#f2c063" stroke-width="5"/>
      <path d="M150 55V93M112 66Q150 80 188 66" fill="none" stroke="#f2c063" stroke-opacity=".5" stroke-width="1.500"/>
      ${[[122, 84, -12], [178, 84, 12]].map(([x, y, a]) => `<path fill="#fff" transform="translate(${x} ${y}) rotate(${a})" d="M0 9c-9-3-11-13-4-18 1-3 5-4 7-2-4 2-3 5 0 7 5 5 4 11-3 13Z"/>`).join("")}
    </g>
  </g></svg>`;
};
if (typeof module !== "undefined") module.exports = mehrRasm;
