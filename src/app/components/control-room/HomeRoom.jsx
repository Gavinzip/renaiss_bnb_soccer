import { media } from "../../../archive";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Clock3,
  Gem,
  Ticket,
} from "lucide-react";
const heroImage = media("football/src/app/assets/hero-world-cup-clean.webp");
import { addPreloadHint, preloadImageDecoded } from "../../utils/preloadAssets";
import { GlareHover } from "../GlareHover";
import { Magnet } from "../Magnet";
import { formatNumber } from "../../data/ticketMath";
import { useCampaignCopy } from "../../i18n/useCampaignCopy";
import { RulesRoom } from "./RulesRoom";

const HERO_SCROLL_VIDEO_URL =
  "https://pub-fd5fa8e098d94c8ead196fd300540428.r2.dev/event-experiences/rcf46f71ce3488f0343c1/football/src/app/assets/Background.web.mp4";

function renderCopyLines(text) {
  return String(text || "")
    .split("\n")
    .map((line, index, lines) => (
      <span key={`${line}-${index}`}>
        {line}
        {index < lines.length - 1 ? <br /> : null}
      </span>
    ));
}

export function preloadHomeRoomAssets() {
  addPreloadHint(heroImage, "image", "image/webp");
  return preloadImageDecoded(heroImage);
}

function useScrollScrubbedHomeVideo(containerRef, videoRef, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;

    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return undefined;

    const reduceMotionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reduceMotionQuery?.matches) {
      video.pause();
      return undefined;
    }

    let frameId = 0;
    let duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 6;
    let latestTargetTime = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    let mobileScrubUnlocked = false;
    let mobileScrubBlocked = false;
    let mobileScrubPrimePromise = null;
    let mobileScrubPauseTimer = 0;
    const coarsePointerQuery = window.matchMedia?.("(pointer: coarse)");
    const shouldPrimeMobileScrub = Boolean(coarsePointerQuery?.matches);

    const prepareMobileScrubVideo = () => {
      video.muted = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
    };

    const pauseMobileScrubAtTarget = () => {
      if (!shouldPrimeMobileScrub) return;
      if (mobileScrubPauseTimer) window.clearTimeout(mobileScrubPauseTimer);

      mobileScrubPauseTimer = window.setTimeout(() => {
        mobileScrubPauseTimer = 0;
        video.pause();
        if (Number.isFinite(latestTargetTime)) {
          video.currentTime = latestTargetTime;
        }
      }, 90);
    };

    const keepMobileScrubDecoderWarm = (event) => {
      if (!shouldPrimeMobileScrub) return;
      if (document.visibilityState === "hidden") return;
      if (video.readyState < 2) {
        if (!video.paused) pauseMobileScrubAtTarget();
        return;
      }

      const isGesture = event?.type === "pointerdown" || event?.type === "touchstart";
      if (mobileScrubBlocked && !mobileScrubUnlocked && !isGesture) return;

      prepareMobileScrubVideo();

      if (mobileScrubUnlocked) {
        video.play()
          .then(pauseMobileScrubAtTarget)
          .catch(() => undefined);
        return;
      }

      if (mobileScrubPrimePromise) return;

      mobileScrubPrimePromise = video.play()
        .then(() => {
          mobileScrubUnlocked = true;
          mobileScrubBlocked = false;
          if (Number.isFinite(latestTargetTime)) video.currentTime = latestTargetTime;
          pauseMobileScrubAtTarget();
        })
        .catch(() => {
          video.pause();
          mobileScrubBlocked = true;
        })
        .finally(() => {
          mobileScrubPrimePromise = null;
        });
    };

    const syncVideoToScroll = () => {
      frameId = 0;
      if (document.visibilityState === "hidden") return;

      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 1;
      const containerTop = container.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(1, container.offsetHeight - viewportHeight);
      const progress = Math.min(1, Math.max(0, (window.scrollY - containerTop) / travel));
      const targetTime = Math.min(Math.max(0, duration - 0.02), Math.max(0, progress * duration));

      latestTargetTime = targetTime;
      if (!shouldPrimeMobileScrub) video.pause();
      if (Number.isFinite(targetTime)) {
        video.currentTime = targetTime;
      }
      keepMobileScrubDecoderWarm();
    };

    const requestSync = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(syncVideoToScroll);
    };

    const handleMetadata = () => {
      duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : duration;
      requestSync();
    };

    const handleMobilePlay = () => {
      if (shouldPrimeMobileScrub) pauseMobileScrubAtTarget();
    };

    video.addEventListener("loadedmetadata", handleMetadata);
    video.addEventListener("play", handleMobilePlay);
    window.addEventListener("pointerdown", keepMobileScrubDecoderWarm, { passive: true });
    window.addEventListener("touchstart", keepMobileScrubDecoderWarm, { passive: true });
    window.addEventListener("scroll", requestSync, { passive: true });
    window.addEventListener("resize", requestSync);
    window.addEventListener("visibilitychange", requestSync);

    if (video.readyState >= 1) handleMetadata();
    requestSync();

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      if (mobileScrubPauseTimer) window.clearTimeout(mobileScrubPauseTimer);
      video.removeEventListener("loadedmetadata", handleMetadata);
      video.removeEventListener("play", handleMobilePlay);
      window.removeEventListener("pointerdown", keepMobileScrubDecoderWarm);
      window.removeEventListener("touchstart", keepMobileScrubDecoderWarm);
      window.removeEventListener("scroll", requestSync);
      window.removeEventListener("resize", requestSync);
      window.removeEventListener("visibilitychange", requestSync);
    };
  }, [containerRef, enabled, videoRef]);
}

function useHomeMediaReady(videoRef) {
  const [mediaReady, setMediaReady] = useState(false);
  const [videoFrameReady, setVideoFrameReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const video = videoRef.current;

    const handleVideoFrameReady = () => {
      if (!cancelled) setVideoFrameReady(true);
    };

    const handleVideoFallback = () => {
      if (!cancelled) setVideoFrameReady(false);
    };

    if (video) {
      if (video.readyState >= 2) handleVideoFrameReady();
      video.addEventListener("loadeddata", handleVideoFrameReady);
      video.addEventListener("canplay", handleVideoFrameReady);
      video.addEventListener("seeked", handleVideoFrameReady);
      video.addEventListener("error", handleVideoFallback);
    }

    preloadHomeRoomAssets().finally(() => {
      if (!cancelled) setMediaReady(true);
    });

    return () => {
      cancelled = true;
      if (video) {
        video.removeEventListener("loadeddata", handleVideoFrameReady);
        video.removeEventListener("canplay", handleVideoFrameReady);
        video.removeEventListener("seeked", handleVideoFrameReady);
        video.removeEventListener("error", handleVideoFallback);
      }
    };
  }, [videoRef]);

  return { mediaReady, videoFrameReady };
}

function HomeTicketFlow({ copy }) {
  const { t } = copy;
  const flowItems = [
    {
      id: "buyback",
      title: t("home.ticketFlowBuybackTitle"),
      body: t("home.ticketFlowBuybackBody"),
    },
    {
      id: "carryover",
      title: t("home.ticketFlowCarryoverTitle"),
      body: t("home.ticketFlowCarryoverBody"),
    },
    {
      id: "settlement",
      title: t("home.ticketFlowSettlementTitle"),
      body: t("home.ticketFlowSettlementBody"),
    },
  ];

  return (
    <section className="home-ticket-flow" aria-label={t("home.ticketFlowAria")}>
      <header className="home-ticket-flow__head">
        <h2>{t("home.ticketFlowTitle")}</h2>
      </header>
      <ol className="home-ticket-flow__steps">
        {flowItems.map((item, index) => {
          return (
            <li className={`is-${item.id}`} key={item.id}>
              <span className="home-ticket-flow__index">{String(index + 1).padStart(2, "0")}</span>
              <strong>{item.title}</strong>
              <p>{item.body}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function HomeRoom({
  activeRound,
  matches,
  rounds,
  onSelectView,
  isActive = true,
}) {
  const copy = useCampaignCopy();
  const { t } = copy;
  const homeRoomRef = useRef(null);
  const heroVideoRef = useRef(null);
  const { mediaReady, videoFrameReady } = useHomeMediaReady(heroVideoRef);
  const activeRoundMatches = matches.filter((match) => match.roundId === activeRound.id);
  useScrollScrubbedHomeVideo(homeRoomRef, heroVideoRef, isActive);

  return (
    <section
      className={[
        "home-room",
        mediaReady ? "is-media-ready" : "is-media-loading",
        videoFrameReady ? "is-video-ready" : "is-video-poster",
      ].join(" ")}
      ref={homeRoomRef}
      hidden={!isActive}
      aria-hidden={isActive ? undefined : "true"}
      aria-label={t("home.aria")}
    >
      <div className="home-video-backdrop" aria-hidden="true">
        <img
          className="home-video-backdrop__poster"
          src={heroImage}
          alt=""
          loading="eager"
          decoding="async"
          fetchpriority="high"
        />
        <video
          className="home-video-backdrop__video"
          ref={heroVideoRef}
          poster={heroImage}
          autoPlay
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          disablePictureInPicture
        >
          <source src={HERO_SCROLL_VIDEO_URL} type="video/mp4" />
        </video>
        <span className="home-video-backdrop__loader" aria-hidden="true" />
      </div>

      <figure className="hero-stage">
        <figcaption className="hero-stage__content">
          <section className="hero-copy">
            <h1>{renderCopyLines(t("home.title"))}</h1>
            <p>
              {{
                'zh-Hant': '活動已結束。回顧 16 強到決賽的 15 筆中獎紀錄。',
                en: 'Event ended. Explore all 15 winners from the round of 16 to the final.',
                ko: '이벤트가 종료되었습니다. 16강부터 결승까지 당첨자 15명을 확인하세요.',
              }[copy.locale]}
            </p>
            <menu className="hero-actions" aria-label={t("home.primaryActionsAria")}>
              <li>
                <Magnet>
                  <button
                    className="hero-action hero-action--primary renaiss-metal-button is-light"
                    type="button"
                    onClick={() => onSelectView("winners")}
                  >
                    <Ticket size={18} strokeWidth={2.2} />
                    {t("nav.winners")}
                    <ArrowRight size={17} strokeWidth={2.2} />
                  </button>
                </Magnet>
              </li>
              <li>
                <Magnet>
                  <button className="hero-action hero-action--ghost renaiss-metal-button" type="button" onClick={() => homeRoomRef.current.querySelector(".home-rules-panel").scrollIntoView()}>
                    <Clock3 size={18} strokeWidth={2.2} />
                    {t("nav.rules")}
                  </button>
                </Magnet>
              </li>
            </menu>
          </section>

        </figcaption>
      </figure>

      <section className="home-scroll-sections">
        <HomeTicketFlow copy={copy} />
        <RulesRoom
          activeRound={activeRound}
          activeRoundMatches={activeRoundMatches}
          rounds={rounds}
          className="home-rules-panel"
          showRewardMap={false}
        />
      </section>
    </section>
  );
}
