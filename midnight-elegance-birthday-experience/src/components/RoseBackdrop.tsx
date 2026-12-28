import clusterBL from "../assets/scene2/garden-bl.webp";
import clusterUR from "../assets/scene2/garden-ur.webp";
import "./RoseBackdrop.css";

/** The shared midnight-navy rose backdrop (Scenes 1 and 3): photographic
    burgundy rose clusters in the corners over a midnight wash, with a soft
    champagne glow and low mist. Static by design — the drifting petals and
    stars come from the persistent Ambient layer in App.tsx, which never
    remounts, so this backdrop never restarts during scene transitions. */
export default function RoseBackdrop() {
  return (
    <div className="rose-bg" aria-hidden="true">
      <img className="rose-bg-rose rose-bg-rose-tl" src={clusterUR} alt="" />
      <img className="rose-bg-rose rose-bg-rose-tr" src={clusterUR} alt="" />
      <img className="rose-bg-rose rose-bg-rose-bl" src={clusterBL} alt="" />
      <img className="rose-bg-rose rose-bg-rose-br" src={clusterBL} alt="" />
      <span className="rose-bg-glow" />
      <span className="rose-bg-mist" />
    </div>
  );
}
