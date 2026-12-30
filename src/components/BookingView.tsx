import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import { BOOKING_MEMORY_KEY } from './MariaPageView';

interface BookingViewProps {
  base: string;
}

const CAL_LINK = 'hair-co-nqbn0s';
const CAL_URL = `https://cal.com/${CAL_LINK}`;

export function BookingView({ base }: BookingViewProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [countdown, setCountdown] = useState<number | null>(null);
  const [stayHere, setStayHere] = useState(false);
  const [calReady, setCalReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const returnUrl = withBase(base, '/maria/');

  // Inicializar embed oficial de Cal.com y escuchar evento de reserva completada
  useEffect(() => {
    const win = window as unknown as Record<string, any>;
    const isMobile = window.innerWidth < 640;

    const markBooked = () => {
      try {
        window.sessionStorage.setItem(BOOKING_MEMORY_KEY, '1');
      } catch {
        // ignore
      }
      setCountdown((prev) => (prev === null ? 12 : prev));
    };

    const fallbackReadyTimer = window.setTimeout(() => setCalReady(true), 3500);

    // Listener de postMessage de Cal.com (respaldo universal)
    const onMessage = (e: MessageEvent) => {
      if (!e.origin.includes('cal.com')) return;
      const d = e.data;
      if (!d) return;
      if (d.type === 'linkReady' || d.action === 'linkReady') {
        setCalReady(true);
      }
      if (
        d.type === 'bookingSuccessful' ||
        d.type === 'bookingSuccessfulV2' ||
        d.action === 'bookingSuccessful' ||
        d.action === 'bookingSuccessfulV2'
      ) {
        markBooked();
      }
    };
    window.addEventListener('message', onMessage);

    // Cargar embed oficial Cal.com si no está cargado
    const initCal = () => {
      if (!win.Cal) {
        const Cal = function (...args: any[]) {
          const cal = win.Cal;
          if (!cal.loaded) {
            cal.ns = {};
            cal.q = cal.q || [];
            const s = document.createElement('script');
            s.src = 'https://app.cal.com/embed/embed.js';
            s.async = true;
            document.head.appendChild(s);
            cal.loaded = true;
          }
          if (args[0] === 'init') {
            const api: any = function (...a: any[]) {
              api.q.push(a);
            };
            const namespace = args[1];
            api.q = api.q || [];
            if (typeof namespace === 'string') {
              cal.ns[namespace] = cal.ns[namespace] || api;
              cal.ns[namespace].q.push(args);
              cal.q.push(['initNamespace', namespace]);
            } else {
              cal.q.push(args);
            }
            return;
          }
          cal.q.push(args);
        };
        win.Cal = Cal;
      }

      win.Cal('init', 'hairco', { origin: 'https://cal.com' });
      win.Cal.ns.hairco('inline', {
        elementOrSelector: '#hairco-cal-embed',
        calLink: CAL_LINK,
        config: { layout: 'month_view', theme: 'light' },
      });
      win.Cal.ns.hairco('ui', {
        theme: 'light',
        styles: { branding: { brandColor: '#5E1168' } },
        hideEventTypeDetails: isMobile,
        layout: 'month_view',
      });
      win.Cal.ns.hairco('on', {
        action: 'linkReady',
        callback: () => setCalReady(true),
      });
      win.Cal.ns.hairco('on', {
        action: 'bookingSuccessfulV2',
        callback: markBooked,
      });
      win.Cal.ns.hairco('on', {
        action: 'bookingSuccessful',
        callback: markBooked,
      });
    };

    initCal();

    return () => {
      window.clearTimeout(fallbackReadyTimer);
      window.removeEventListener('message', onMessage);
    };
  }, []);

  // Cuenta atrás sutil tras confirmar la cita para regresar a la página principal de María
  useEffect(() => {
    if (countdown === null || stayHere) return;
    if (countdown <= 0) {
      window.location.href = returnUrl;
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, stayHere, returnUrl]);

  return (
    <div className="bg-[#FFF9F5] min-h-[75dvh] overflow-x-clip">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-8 pb-3 sm:pb-6">
        {/* Retorno limpio */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 sm:mb-6">
          <a
            href={returnUrl}
            className="btn-press inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5E1168] hover:text-[#C2185B] py-1"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.bookingBack}</span>
          </a>

          <a
            href={CAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] sm:text-xs font-medium text-[#685E65] hover:text-[#5E1168] underline underline-offset-4 inline-flex items-center gap-1 py-1"
          >
            <span>{t.bookingOpenExternal}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Cabecera compacta en móvil para que el calendario quepa en una pantalla */}
        <div className="max-w-2xl">
          <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-0.5 sm:mb-1.5">
            {t.bookingEyebrow}
          </p>
          <h1 className="font-display text-xl sm:text-4xl font-semibold tracking-tight text-[#141113] leading-tight">
            {t.bookingTitle}
          </h1>
          <p className="hidden sm:block mt-2.5 text-base text-[#4A4248] leading-relaxed">
            {t.bookingSubtitle}
          </p>
        </div>

        {/* Aviso sutil de redirección automática tras confirmar en Cal.com */}
        {countdown !== null && (
          <div
            role="status"
            className="mt-3 sm:mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md bg-[#FDF2F7] border border-[#EADAE2] px-4 py-3 text-xs sm:text-sm text-[#141113]"
          >
            <span className="font-semibold text-[#5E1168]">
              {stayHere ? t.mariaBookedNotice : t.bookingCountdown(countdown)}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              {!stayHere && (
                <button
                  type="button"
                  onClick={() => setStayHere(true)}
                  className="text-xs font-medium text-[#685E65] hover:text-[#141113] underline underline-offset-4 cursor-pointer py-1"
                >
                  {t.bookingStay}
                </button>
              )}
              <a
                href={returnUrl}
                className="btn-press h-9 px-4 rounded-md bg-[#5E1168] text-white text-xs font-semibold hover:bg-[#E91E63] inline-flex items-center justify-center"
              >
                {t.bookingReturnNow}
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Contenedor Cal.com estable y full responsive (ancho completo en móvil) */}
      <div className="max-w-5xl mx-auto px-0 sm:px-6 lg:px-8 pb-8 sm:pb-14">
        <div className="relative w-full min-h-[460px] sm:min-h-[540px] rounded-none sm:rounded-xl bg-[#FFFDFB] border-y sm:border border-[#EADAE2] overflow-hidden">
          {!calReady && (
            <div
              aria-hidden="true"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#FFFDFB] px-6 text-center pointer-events-none"
            >
              <div className="h-8 w-8 rounded-full border-2 border-[#EADAE2] border-t-[#5E1168] animate-spin" />
              <p className="text-xs font-medium text-[#685E65]">{t.bookingTitle}…</p>
            </div>
          )}
          <div
            ref={containerRef}
            id="hairco-cal-embed"
            className="w-full min-h-[460px] sm:min-h-[540px]"
          />
        </div>
      </div>
    </div>
  );
}
