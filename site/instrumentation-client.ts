/**
 * Next runs this file before the app hydrates, so it is the one place that
 * lands ahead of react-dom.
 *
 * WizeLens: React reports every commit to a global hook that react-dom reads
 * once, when it loads. This import installs it, so each render is timed per
 * component. The browser only sends when its server traces; see components/wizelens.tsx.
 */
import "@wizeworks/lens-react/install";
