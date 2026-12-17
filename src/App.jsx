import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { animate, inView } from "motion";
import Scene from "./Scene.jsx";
gsap.registerPlugin(ScrollTrigger);

const lines = [
  "Jalan sepi. Layar menyala.",
  "Satu pesan cukup untuk bikin malam terasa ramai.",
  "ChatVerse: ngobrol tanpa berisik.",
];
const rows = [["01", "Pesan yang terasa langsung"], ["02", "Gelap di mata, terang di obrolan"], ["03", "Dibuat sendiri, bukan template"]];

export default function App() {
  const flow = useRef({ speed: 1, lift: 0 }).current;
  const audio = useRef(null);
  const title = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.085 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from(".hero .ln", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.12, delay: 0.2 });
      gsap.from(".hero .sub, .hero .btns", { opacity: 0, y: 16, duration: 1, delay: 0.9 });
      gsap.to(flow, { speed: 4.5, lift: 1.6, scrollTrigger: { trigger: ".manifest", start: "top 90%", end: "bottom 30%", scrub: 0.6 } });
      gsap.to(flow, { speed: 1, lift: 0, scrollTrigger: { trigger: ".list", start: "top 80%", end: "top 30%", scrub: 0.6 } });
      gsap.utils.toArray(".mline").forEach((el) =>
        gsap.fromTo(el, { opacity: 0.14 }, { opacity: 1, scrollTrigger: { trigger: el, start: "top 75%", end: "top 45%", scrub: true } })
      );
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 2.4 });
      tl.to(title.current, { "--gx": "6px", duration: 0.05 }).to(title.current, { "--gx": "-5px", duration: 0.05 })
        .to(title.current, { "--gx": "0px", duration: 0.08 });
    });

    inView(".row", (el) => { animate(el, { opacity: [0, 1], transform: ["translateX(-24px)", "none"] }, { duration: 0.7, ease: [0.16, 1, 0.3, 1] }); });
    document.querySelectorAll(".row").forEach((el) => {
      el.addEventListener("pointerenter", () => animate(el.querySelector(".bar"), { scaleX: 1 }, { duration: 0.4 }));
      el.addEventListener("pointerleave", () => animate(el.querySelector(".bar"), { scaleX: 0 }, { duration: 0.4 }));
    });
    return () => { ctx.revert(); lenis.destroy(); };
  }, []);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (on) { animate(a.volume !== undefined ? 0.7 : 0, 0, { duration: 0.6, onUpdate: (v) => (a.volume = v), onComplete: () => a.pause() }); setOn(false); return; }
    a.volume = 0; a.play(); animate(0, 0.7, { duration: 1.2, onUpdate: (v) => (a.volume = v) }); setOn(true);
    gsap.fromTo(title.current, { "--gx": "14px" }, { "--gx": "0px", duration: 0.5, ease: "steps(6)" });
  };

  return (
    <>
      <Scene flow={flow} />
      <audio ref={audio} src="/sound.mp3" loop preload="none" />
      <header className="top"><span>ChatVerse</span><button onClick={toggle} className="snd">{on ? "Suara: nyala" : "Suara: mati"}</button></header>
      <main>
        <section className="hero">
          <h1 ref={title} data-text="ChatVerse" className="glitch"><span className="mask"><span className="ln">ChatVerse</span></span></h1>
          <p className="sub">Geser layar untuk memutar jalannya.</p>
          <div className="btns">
            <button className="cta" onClick={toggle}>{on ? "Matikan suara" : "Nyalakan suara"}</button>
            <a className="ghost" href="https://github.com/zakss024-spec/Web-ChatVerse" target="_blank" rel="noreferrer">Lihat di GitHub</a>
          </div>
        </section>
        <section className="manifest">{lines.map((l) => <p className="mline" key={l}>{l}</p>)}</section>
        <section className="list">{rows.map(([n, t]) => (
          <div className="row" key={n}><span className="num">{n}</span><span className="txt">{t}</span><i className="bar" /></div>
        ))}</section>
        <footer><span>© {new Date().getFullYear()} ChatVerse</span><span>Dibuat oleh Zakss</span></footer>
      </main>
    </>
  );
}