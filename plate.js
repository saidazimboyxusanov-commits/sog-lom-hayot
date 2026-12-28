// Hayot daraxti: shisha shar ichida o'sadi. Har bir bajarilgan odat bitta shoxni gullatadi.
(function () {
  const HABITS = ["colorful-food", "moved", "hydrated", "rested"];
  const TICKS = 48;
  // x, y — shox uchidagi gulning markazi; path — tanadan chiqqan shox.
  const BRANCHES = [
    { x: 92, y: 158, path: "M158 206C140 196 114 190 96 170" },
    { x: 132, y: 92, path: "M160 178C154 150 144 128 134 104" },
    { x: 196, y: 90, path: "M161 170C168 146 182 126 194 102" },
    { x: 230, y: 156, path: "M162 202C182 194 208 188 226 168" },
  ];
  const LEAVES = [[0, 0, 27], [-20, 11, 18], [20, 11, 18], [-11, -16, 17], [13, -15, 17]];
  let serial = 0;

  function branch(habit, index, on) {
    const { x, y, path } = BRANCHES[index];
    const petals = [0, 72, 144, 216, 288]
      .map((angle) => `<ellipse cx="0" cy="-6.500" rx="4" ry="6" transform="rotate(${angle})"/>`).join("");
    return `<g class="motif" data-plate-habit="${habit}" data-on="${on}">
      <path class="limb" d="${path}"/>
      <g transform="translate(${x} ${y})"><g class="crown">
        ${LEAVES.map(([cx, cy, r]) => `<circle class="leaf" cx="${cx}" cy="${cy}" r="${r}"/>`).join("")}
        <circle class="shine" cx="-8" cy="-10" r="8"/>
        <g class="blossom">${petals}<circle class="pollen" r="3.500"/></g>
      </g></g>
      <circle class="hit" cx="${x}" cy="${y}" r="42"/>
    </g>`;
  }

  // Ichilgan suv yerdagi maysani o'stiradi.
  function grass(index, on) {
    const x = [88, 122, 200, 234][index];
    return `<g class="sprig" data-on="${on}" transform="translate(${x} 247)">
      <path class="blade" d="M0 0C-3-9-9-14-14-16C-13-8-8-2 0 0ZM0 0C-3-13-1-22 2-27C6-18 5-8 0 0ZM0 0C4-9 10-13 16-14C14-6 8-1 0 0Z"/>
    </g>`;
  }

  // habits: {id: boolean}, water: 0..1, score: 0..1
  function full(habits, water, score) {
    serial += 1;
    const id = `tree${serial}`; // Har bir SVG o'z gradientiga ega: yashirin SVG'dagisi ishlamaydi.
    const lit = Math.round(score * TICKS);
    const ticks = Array.from({ length: TICKS }, (_, i) =>
      `<path class="rim" data-on="${i < lit}" transform="rotate(${i * (360 / TICKS)} 160 156)" d="M160 6V15"/>`).join("");
    return `<svg class="plate" viewBox="0 0 320 320" aria-hidden="true">
      <defs>
        <radialGradient id="${id}g" cx="36%" cy="26%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#bff0dc" stop-opacity=".1"/><stop offset="1" stop-color="#7fd6c4" stop-opacity=".28"/></radialGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eefaff"/><stop offset="1" stop-color="#9cc9c4"/></linearGradient>
        <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>
        <clipPath id="${id}c"><circle cx="160" cy="156" r="129"/></clipPath>
      </defs>
      ${ticks}
      <path class="stand" fill="url(#${id}b)" d="M96 268H224L238 300Q240 308 230 308H90Q80 308 82 300Z"/>
      <circle fill="url(#${id}g)" cx="160" cy="156" r="129"/>
      <g clip-path="url(#${id}c)">
        <path fill="url(#${id}s)" d="M20 256Q90 232 160 243T300 250V300H20Z"/>
        ${[0, 1, 2, 3].map((i) => grass(i, water >= (i + 1) / 4)).join("")}
        <path class="trunk" d="M146 250C154 230 153 200 157 168H164C165 200 167 230 176 250Z"/>
        ${HABITS.map((habit, i) => branch(habit, i, Boolean(habits[habit]))).join("")}
        ${[[70, 3], [104, 2], [138, 3.4], [172, 2.2], [206, 3], [240, 2.4]].map(([x, r], i) => `<circle class="globe-snow" cx="${x}" cy="24" r="${r}" style="--i:${i}"/>`).join("")}
        ${[[84, 214], [128, 226], [198, 220], [238, 206]].map(([x, y], i) => `<circle class="firefly" cx="${x}" cy="${y}" r="3.200" style="--i:${i}"/>`).join("")}
      </g>
      <circle class="orb" cx="160" cy="156" r="129"/>
      <path class="glint" d="M62 128C70 88 98 58 136 46"/>
      <path class="glint small" d="M258 190C254 204 247 216 238 226"/>
    </svg>`;
  }

  function update(svg, habits, water, score) {
    const lit = Math.round(score * TICKS);
    svg.querySelectorAll(".rim").forEach((el, i) => { el.dataset.on = i < lit; });
    svg.querySelectorAll(".sprig").forEach((el, i) => { el.dataset.on = water >= (i + 1) / 4; });
    svg.querySelectorAll(".motif").forEach((el) => {
      el.dataset.on = Boolean(habits[el.dataset.plateHabit]);
    });
  }

  const MINI = [[11, 20], [16, 11.5], [24.5, 11.5], [29, 20]];
  function mini(habits) {
    return `<svg class="plate-mini" viewBox="0 0 40 40" aria-hidden="true">
      <circle class="mini-orb" cx="20" cy="20" r="18.500"/>
      <path class="mini-trunk" d="M20 33V20M20 27L12 21M20 27L28 21M20 21L17 14M20 21L23.500 14"/>
      ${HABITS.map((id, i) => `<circle class="mini-petal" data-plate-habit="${id}" data-on="${Boolean(habits[id])}" cx="${MINI[i][0]}" cy="${MINI[i][1]}" r="4.800"/>`).join("")}
    </svg>`;
  }

  window.Plate = { HABITS, full, update, mini };
}());
