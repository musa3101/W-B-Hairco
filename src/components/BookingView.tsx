import { useEffect, useRef, useState } from 'react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import { ArrowFillButton } from './ui/arrow-fill-button';
import { BOOKING_MEMORY_KEY } from './MariaPageView';

interface BookingViewProps {
  base: string;
}

const CAL_LINK = 'hair-co-nqbn0s';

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
    <section
      className="relative min-h-[calc(100dvh-74px)] bg-[#2A0830] overflow-x-clip"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(194, 24, 91, 0.22), transparent 58%)',
      }}
    >
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-10 sm:pb-16">
        {/* Cabecera minimalista sin ruido visual */}
        <div className="text-center mb-5 sm:mb-8 px-2">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-white leading-tight">
            {t.bookingTitle}
          </h1>
        </div>

        {/* Aviso sutil de redirección automática tras confirmar en Cal.com */}
        {countdown !== null && (
          <div
            role="status"
            className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3.5 text-xs sm:text-sm text-white"
          >
            <span className="font-medium text-[#F09BC2]">
              {stayHere ? t.mariaBookedNotice : t.bookingCountdown(countdown)}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              {!stayHere && (
                <button
                  type="button"
                  onClick={() => setStayHere(true)}
                  className="text-xs font-medium text-white/75 hover:text-white underline underline-offset-4 cursor-pointer py-1"
                >
                  {t.bookingStay}
                </button>
              )}
              <ArrowFillButton
                href={returnUrl}
                btnText={t.bookingReturnNow}
              />
            </div>
          </div>
        )}

        {/* Tarjeta blanca de Cal.com elevada sobre fondo ciruela profundo */}
        <div className="relative w-full min-h-[520px] sm:min-h-[580px] rounded-2xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.42)] ring-1 ring-white/15 overflow-hidden">
          {!calReady && (
            <div
              aria-hidden="true"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white px-6 text-center pointer-events-none"
            >
              <div className="h-8 w-8 rounded-full border-2 border-[#EADAE2] border-t-[#5E1168] animate-spin" />
              <p className="text-xs font-medium text-[#4A4046]">{t.bookingTitle}…</p>
            </div>
          )}
          <div
            ref={containerRef}
            id="hairco-cal-embed"
            className="w-full min-h-[520px] sm:min-h-[580px]"
          />
        </div>
      </div>
    </section>
  );
}
