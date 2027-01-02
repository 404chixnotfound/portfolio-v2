import { ArrowRight } from "lucide-react";

const PHOTOS = [
  { src: "/events/dnice-26-main-hall-640.webp", size: [640, 427], alt: "The main hall at DNICE 26, full of people", caption: "DNICE 26, main hall" },
  { src: "/events/dnice-26-participant-640.webp", size: [640, 853], alt: "A DNICE 26 participant in an ochre kaftan and a conference lanyard", caption: "DNICE 26, participant" },
  { src: "/events/monad-blitz-abuja-venue-640.webp", size: [640, 360], alt: "Builders at laptops during Monad Blitz Abuja", caption: "Monad Blitz Abuja" },
  { src: "/events/monad-blitz-abuja-poster-640.webp", size: [640, 640], alt: "Monad Blitz Abuja poster, August 22, 2026", caption: "Monad Blitz poster" },
  { src: "/events/developer-meetup-640.webp", size: [640, 480], alt: "A developer meet-up around a U-shaped table", caption: "Developer meet-up" },
];

const NUMBERS = [
  ["51", "migrations"],
  ["4", "projects"],
  ["10+", "events"],
];

export function WrapBand() {
  return (
    <section className="wrapband" id="wrap26" aria-labelledby="wrap26-title">
      <div className="wrapband-top">
        <h2 id="wrap26-title">
          Wrap<span>.2026</span>
        </h2>
        <div className="wrapband-copy">
          <p>A short slide story of the year: what I shipped, the numbers behind it, and the rooms I showed up in.</p>
          <a className="btn solid" href="/wrap">
            Open the slides <ArrowRight aria-hidden />
          </a>
        </div>
      </div>
      <ul className="wrapband-photos" tabIndex={0} role="region" aria-label="Wrap 2026 photos">
        {PHOTOS.map((photo) => (
          <li key={photo.src}>
            <figure>
              <img src={photo.src} width={photo.size[0]} height={photo.size[1]} alt={photo.alt} loading="lazy" decoding="async" />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <dl className="wrapband-numbers">
        {NUMBERS.map(([value, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
