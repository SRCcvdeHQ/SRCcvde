import { useState } from "react";

const deck = [
  {
    id: "nexus",
    name: "Nexus",
    what: "A research catalog with customer accounts",
    href: "https://nexus.sciencebyhugs.com",
    img: "/work/nexus.jpg",
    w: 1280,
    h: 800,
  },
  {
    id: "stone",
    name: "Stone-Bruckner Group",
    what: "A family company’s site, built around a bridge that draws itself",
    href: "https://stonebrucknergroup.com",
    img: "/work/stone-bruckner.jpg",
    w: 1280,
    h: 800,
  },
  {
    id: "bite",
    name: "Last Bite Standing",
    what: "An iPhone card game that settles where to eat",
    href: "https://apps.apple.com/us/app/last-bite-standing/id6831430666",
    img: "/work/last-bite-standing.jpg",
    w: 720,
    h: 1240,
  },
];

/** Real projects, stacked like prints on a desk. Pick one to bring it forward. */
export function WorkDeck() {
  // Back to front; the last id is the project on top.
  const [order, setOrder] = useState(deck.map((d) => d.id));
  const top = deck.find((d) => d.id === order[order.length - 1])!;
  return (
    <div className="deck">
      <div className="deck-pile" role="group" aria-label="Recent projects">
        {deck.map((d) => (
          <button
            key={d.id}
            type="button"
            className={`deck-card deck-${d.id}`}
            style={{ zIndex: order.indexOf(d.id) + 1 }}
            aria-pressed={d.id === top.id}
            aria-label={`Show ${d.name}`}
            onClick={() =>
              setOrder((o) => [...o.filter((id) => id !== d.id), d.id])
            }
          >
            <img src={d.img} alt="" width={d.w} height={d.h} decoding="async" />
          </button>
        ))}
      </div>
      <p className="deck-cap m0" aria-live="polite">
        <span>
          <strong>{top.name}.</strong> {top.what}.
        </span>{" "}
        <a href={top.href}>
          {top.id === "bite" ? "Get the app" : "Visit the site"}
        </a>
      </p>
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  accent,
  copy,
  children,
  small = false,
}: {
  small?: boolean;
  eyebrow: string;
  title: string;
  accent?: string;
  copy?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="wrap subhero">
      <p className="t-mono fd c-mute2" style={{ margin: "0 0 28px" }}>
        § {eyebrow}
      </p>
      <h1
        className={small ? "t-h2 fd m0" : "t-dis t-dis-sm fd m0"}
        style={{ animationDelay: ".08s" }}
      >
        {title}
        {accent && (
          <>
            {" "}
            <span>{accent}</span>
          </>
        )}
      </h1>
      {copy && (
        <p
          className="t-lead fd c-cream"
          style={{
            margin: "clamp(32px, 4vw, 56px) 0 0",
            maxWidth: 760,
            fontSize: "clamp(20px, 2vw, 28px)",
            animationDelay: ".16s",
          }}
        >
          {copy}
        </p>
      )}
      {children}
    </section>
  );
}
