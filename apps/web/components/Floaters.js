// Slow, soft botanical shapes (leaves, petals, seeds) drifting upward behind
// every page. Fixed list, so server and browser render the same markup.
const PATHS = {
  leaf: "M12 2C6.5 5.5 3.5 11.5 5.5 20c6.8-1 12.2-5.8 13.5-14-2-1.8-4.6-3.2-7-4zM12 6c-1.6 3.4-2.8 7.2-3.6 11",
  slim: "M12 1.5c4.2 4.2 6.2 9.4 3 17.5-1 2.6-3 4.5-3 4.5s-2-1.9-3-4.5C6 10.900 7.800 5.700 12 1.500z",
  petal: "M12 2c4.500 3.200 6.500 8.500 0 20-6.500-11.500-4.500-16.800 0-20z",
  seed: "M12 3c3 0 5 3.500 5 8s-2 10-5 10-5-5.500-5-10 2-8 5-8z",
};

const COLORS = {
  moss: "#6E9B6A",
  leaf: "#6DBE5B",
  sage: "#A3C7A0",
  gold: "#E2B655",
  clay: "#D69773",
  rose: "#E4AFA6",
};

const ITEMS = [
  { k: "leaf", c: "sage", left: "5%", s: 26, d: 34, delay: 0, x: "6vw", o: 0.42 },
  { k: "slim", c: "leaf", left: "16%", s: 18, d: 42, delay: 6, x: "-4vw", o: 0.34 },
  { k: "petal", c: "rose", left: "27%", s: 20, d: 38, delay: 12, x: "5vw", o: 0.4 },
  { k: "leaf", c: "leaf", left: "38%", s: 30, d: 46, delay: 3, x: "-6vw", o: 0.3 },
  { k: "seed", c: "gold", left: "49%", s: 14, d: 36, delay: 16, x: "4vw", o: 0.5 },
  { k: "slim", c: "leaf", left: "58%", s: 24, d: 40, delay: 9, x: "-5vw", o: 0.4 },
  { k: "petal", c: "gold", left: "68%", s: 18, d: 44, delay: 20, x: "6vw", o: 0.4 },
  { k: "leaf", c: "clay", left: "77%", s: 22, d: 37, delay: 5, x: "-4vw", o: 0.32 },
  { k: "seed", c: "leaf", left: "85%", s: 12, d: 33, delay: 14, x: "3vw", o: 0.45 },
  { k: "leaf", c: "sage", left: "92%", s: 28, d: 48, delay: 10, x: "-6vw", o: 0.36 },
  { k: "slim", c: "gold", left: "11%", s: 16, d: 52, delay: 24, x: "5vw", o: 0.32 },
  { k: "petal", c: "sage", left: "63%", s: 24, d: 50, delay: 28, x: "-3vw", o: 0.32 },
];

export default function Floaters() {
  return (
    <div className="floaters" aria-hidden="true">
      {ITEMS.map((it, i) => (
        <span
          key={i}
          className="floater"
          style={{
            left: it.left,
            "--s": `${it.s}px`,
            "--d": `${it.d}s`,
            "--delay": `-${it.delay}s`,
            "--x": it.x,
            "--o": it.o,
            "--c": COLORS[it.c],
          }}
        >
          <svg viewBox="0 0 24 24" focusable="false">
            <path d={PATHS[it.k]} />
          </svg>
        </span>
      ))}
    </div>
  );
}
