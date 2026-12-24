import { useEffect, useRef, useState } from "react";
import { useLang } from "../lib/i18n.js";

/**
 * Camera barcode scanner: native BarcodeDetector where available (Chrome),
 * dynamic-import ZXing fallback elsewhere (iPhone Safari, Firefox), and a
 * manual-entry fallback when there is no camera at all.
 */
export default function BarcodeModal({ onClose, onFound }) {
  const { t } = useLang();
  const [manual, setManual] = useState("");
  const [cameraError, setCameraError] = useState(false);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const zxingControlsRef = useRef(null);
  const zxingReaderRef = useRef(null);

  const hasNative =
    typeof window !== "undefined" && "BarcodeDetector" in window;
  const hasCamera =
    typeof navigator !== "undefined" && !!navigator.mediaDevices;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      if (!hasCamera) {
        setCameraError(true);
        return;
      }
      try {
        if (hasNative) {
          // --- Path A: native BarcodeDetector (Chrome/Android) ---
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" },
          });
          if (cancelled) {
            stream.getTracks().forEach((tr) => tr.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play().catch(() => {});
          }
          setScanning(true);
          const detector = new window.BarcodeDetector();
          timerRef.current = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes && codes.length > 0) {
                clearInterval(timerRef.current);
                onFound(codes[0].rawValue);
              }
            } catch {
              /* transient decode errors are fine */
            }
          }, 400);
        } else {
          // --- Path B: ZXing fallback (iPhone Safari, Firefox, others) ---
          // Loaded on demand so browsers with native support never pay for it.
          const [
            { BrowserMultiFormatReader },
            { DecodeHintType, BarcodeFormat },
          ] = await Promise.all([
            import("@zxing/browser"),
            import("@zxing/library"),
          ]);
          if (cancelled) return;
          const hints = new Map();
          hints.set(DecodeHintType.POSSIBLE_FORMATS, [
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.ITF,
          ]);
          const reader = new BrowserMultiFormatReader(hints, {
            delayBetweenScanAttempts: 350,
          });
          zxingReaderRef.current = reader;
          const controls = await reader.decodeFromVideoDevice(
            undefined,
            videoRef.current,
            (result) => {
              if (result) {
                try {
                  controls?.stop();
                } catch {
                  /* already stopped */
                }
                onFound(result.getText());
              }
            },
          );
          if (cancelled) {
            try {
              controls.stop();
            } catch {
              /* already stopped */
            }
            return;
          }
          zxingControlsRef.current = controls;
          setScanning(true);
        }
      } catch {
        setCameraError(true);
      }
    }

    start();
    return () => {
      cancelled = true;
      if (timerRef.current) clearInterval(timerRef.current);
      try {
        zxingControlsRef.current?.stop();
      } catch {
        /* already stopped */
      }
      zxingReaderRef.current?.reset?.();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submitManual = (e) => {
    e.preventDefault();
    const v = manual.trim();
    if (v) onFound(v);
  };

  return (
    <div
      className="fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="pop w-full max-w-md rounded-3xl bg-surface p-5 dark:bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold dark:text-stone-100">
            {t("scanBtn")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl bg-stone-900">
          <video
            ref={videoRef}
            muted
            playsInline
            className={`aspect-video w-full object-cover ${cameraError ? "hidden" : ""}`}
          />
          {cameraError && (
            <div className="flex aspect-video flex-col items-center justify-center gap-2 p-6 text-center text-stone-300">
              <span className="text-4xl">📷</span>
              <p className="text-sm">{t("scanUnsupported")}</p>
            </div>
          )}
          {!cameraError && (
            <div className="flex items-center justify-center gap-2 bg-stone-800 py-2 text-xs text-stone-300">
              {scanning ? (
                <>
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand" />
                  {t("cameraHint")}
                </>
              ) : (
                "…"
              )}
            </div>
          )}
        </div>

        <form onSubmit={submitManual} className="mt-4">
          <label className="text-xs font-bold tracking-wide text-ink/50">
            {t("barcodePlaceholder")}
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              placeholder="8901719134845"
              className="h-12 flex-1 rounded-xl border border-ink/20 bg-surface px-4 text-stone-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:text-stone-100 dark:focus:ring-brand/30"
            />
            <button
              type="submit"
              className="h-12 rounded-xl bg-brand px-5 font-bold text-white transition hover:bg-brand/90 disabled:opacity-40"
              disabled={!manual.trim()}
            >
              {t("open")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
