// Rishton lagani: har bir bajarilgan odat naqshning bir qismini bo'yaydi.
(function () {
  const HABITS = ["colorful-food", "moved", "hydrated", "rested"];
  const RIM_PETALS = 40;

  const turn = (angle) => `transform="rotate(${angle} 160 160)"`;

  function motif(habit, index, done) {
    return `<g class="motif" data-plate-habit="${habit}" data-on="${done}" ${turn(index * 90)}>
      <path class="hit" d="M112 40H208V106H112Z"/>
      <path class="leaf" d="M139 98C120 94 111 80 113 62C128 66 139 78 139 98Z"/>
      <path class="leaf" d="M181 98C200 94 209 80 207 62C192 66 181 78 181 98Z"/>
      <path class="bud" d="M160 41C187 60 185 90 160 104C135 90 133 60 160 41Z"/>
      <path class="core" d="M160 59C172 69 171 85 160 93C149 85 148 69 160 59Z"/>
    </g>`;
  }

  function sprig(index, on) {
    return `<g class="sprig" data-on="${on}" ${turn(45 + index * 90)}>
      <path class="stem" d="M160 104V56"/>
      <path class="blade" d="M160 60C167 51 167 45 160 38C153 45 153 51 160 60Z"/>
      <path class="blade" d="M160 80C172 78 177 71 177 62C167 63 160 70 160 80Z"/>
      <path class="blade" d="M160 80C148 78 143 71 143 62C153 63 160 70 160 80Z"/>
    </g>`;
  }

  // habits: {id: boolean}, water: 0..1, score: 0..1
  function full(habits, water, score) {
    const lit = Math.round(score * RIM_PETALS);
    let rim = "";
    for (let i = 0; i < RIM_PETALS; i += 1) {
      rim += `<path class="rim" data-on="${i < lit}" ${turn(i * (360 / RIM_PETALS))} d="M160 9C168 16 168 24 160 32C152 24 152 16 160 9Z"/>`;
    }
    return `<svg class="plate" viewBox="0 0 320 320" aria-hidden="true">
      <circle class="glaze" cx="160" cy="160" r="158"/>
      <circle class="line" cx="160" cy="160" r="154"/>
      ${rim}
      <circle class="line strong" cx="160" cy="160" r="125"/>
      ${[0, 1, 2, 3].map((i) => sprig(i, water >= (i + 1) / 4)).join("")}
      ${HABITS.map((id, i) => motif(id, i, Boolean(habits[id]))).join("")}
      <circle class="line strong" cx="160" cy="160" r="53"/>
    </svg>`;
  }

  function update(svg, habits, water, score) {
    const lit = Math.round(score * RIM_PETALS);
    svg.querySelectorAll(".rim").forEach((el, i) => { el.dataset.on = i < lit; });
    svg.querySelectorAll(".sprig").forEach((el, i) => { el.dataset.on = water >= (i + 1) / 4; });
    svg.querySelectorAll(".motif").forEach((el) => {
      el.dataset.on = Boolean(habits[el.dataset.plateHabit]);
    });
  }

  function mini(habits) {
    return `<svg class="plate-mini" viewBox="0 0 40 40" aria-hidden="true">
      <circle class="glaze" cx="20" cy="20" r="19"/>
      ${HABITS.map((id, i) => `<path class="mini-petal" data-plate-habit="${id}" data-on="${Boolean(habits[id])}" transform="rotate(${i * 90} 20 20)" d="M20 4C27 9 26 15 20 18C14 15 13 9 20 4Z"/>`).join("")}
    </svg>`;
  }

  window.Plate = { HABITS, full, update, mini };
}());
