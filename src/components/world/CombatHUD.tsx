import { useEffect, useState } from 'react';
import { Crosshair, RefreshCw, Shield, Zap } from 'lucide-react';
import type { ViewportMetrics } from '../../hooks/useCrossDeviceInput';
import type { CombatSnapshot } from '../../types/combat';

interface CombatHUDProps {
  combat: CombatSnapshot;
  showTouchControls: boolean;
  viewport: ViewportMetrics;
}

export function CombatHUD({ combat, showTouchControls, viewport }: CombatHUDProps) {
  const [damageRecent, setDamageRecent] = useState(false);
  const [hitMarkerRecent, setHitMarkerRecent] = useState(false);
  const { weapon, health, lastHitMarkerAt } = combat;

  const dodgeCooldownActive = weapon.dodgeCooldown > 0.05;

  useEffect(() => {
    if (health.lastDamageAt <= 0) return;
    const elapsed = Date.now() - health.lastDamageAt;
    if (elapsed >= 420) return;
    const showId = window.setTimeout(() => setDamageRecent(true), 0);
    const hideId = window.setTimeout(() => setDamageRecent(false), 420 - elapsed);
    return () => {
      window.clearTimeout(showId);
      window.clearTimeout(hideId);
    };
  }, [health.lastDamageAt]);

  useEffect(() => {
    if (lastHitMarkerAt <= 0) return;
    const elapsed = Date.now() - lastHitMarkerAt;
    if (elapsed >= 180) return;
    const showId = window.setTimeout(() => setHitMarkerRecent(true), 0);
    const hideId = window.setTimeout(() => setHitMarkerRecent(false), 180 - elapsed);
    return () => {
      window.clearTimeout(showId);
      window.clearTimeout(hideId);
    };
  }, [lastHitMarkerAt]);

  const lowHealth = health.health > 0 && health.health <= 25;
  const compactLandscape = viewport.isCompactHeight && viewport.isLandscape;

  return (
    <>
      {/* Screen-edge Crimson Damage / Low-Health Vignette */}
      {(damageRecent || lowHealth) && !health.isDefeated && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-150"
          style={{
            background: damageRecent
              ? 'radial-gradient(circle at center, transparent 48%, rgba(220, 38, 38, 0.42) 100%)'
              : 'radial-gradient(circle at center, transparent 58%, rgba(185, 28, 28, 0.24) 100%)',
          }}
        />
      )}

      {/* Tactical Over-Shoulder Crosshair & Hit Marker (shown once Pulse Carbine unlocks) */}
      {weapon.unlocked && !health.isDefeated && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
        >
          {weapon.isAiming ? (
            <div className="relative flex h-10 w-10 items-center justify-center">
              <span className="absolute left-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-[#EA7338]" />
              <span className="absolute right-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-[#EA7338]" />
              <span className="absolute left-1/2 top-0 h-2.5 w-px -translate-x-1/2 bg-[#EA7338]" />
              <span className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-[#EA7338]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#F4F6F9] shadow-[0_0_6px_#EA7338]" />
            </div>
          ) : (
            <div className="h-1.5 w-1.5 rounded-full bg-[#DCE2EC]/55 ring-1 ring-[#07080A]/80" />
          )}

          {hitMarkerRecent && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="absolute h-5 w-0.5 rotate-45 bg-[#FFB070]" />
              <span className="absolute h-5 w-0.5 -rotate-45 bg-[#FFB070]" />
            </div>
          )}
        </div>
      )}

      {/* Compact Weapon, Ammo & Dodge Badge (progressively revealed in Chapter 2+) */}
      {weapon.unlocked && (
        <div
          className="pointer-events-none fixed z-20"
          style={
            showTouchControls
              ? {
                  right: 'max(0.9rem, env(safe-area-inset-right))',
                  top: compactLandscape ? '5.4rem' : '8.8rem',
                }
              : {
                  right: 'max(1.25rem, env(safe-area-inset-right))',
                  bottom: 'max(1.25rem, env(safe-area-inset-bottom))',
                }
          }
        >
          <div className="w-[164px] sm:w-[196px] border border-[#282E38] bg-[#0A0C10]/90 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.14em] text-[#9CA5B4] uppercase">
                <Crosshair className="h-3 w-3 text-[#EA7338]" aria-hidden="true" />
                <span>PULSE</span>
              </span>
              <span
                className={`font-mono-tech text-[10px] uppercase ${
                  weapon.isDodging
                    ? 'text-[#7FE0D6]'
                    : dodgeCooldownActive
                      ? 'text-[#7D8796]'
                      : 'text-[#DCE2EC]'
                }`}
              >
                {weapon.isDodging ? (
                  <span className="inline-flex items-center gap-0.5">
                    <Shield className="h-2.5 w-2.5 text-[#7FE0D6]" aria-hidden="true" />
                    I-FRAME
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5">
                    <Zap className="h-2.5 w-2.5 text-[#EA7338]" aria-hidden="true" />
                    {dodgeCooldownActive ? `${weapon.dodgeCooldown.toFixed(1)}s` : 'DODGE'}
                  </span>
                )}
              </span>
            </div>

            <div className="mt-1 flex items-baseline justify-between">
              <div className="font-mono-tech text-lg font-bold leading-none text-[#F4F6F9]">
                <span className={weapon.ammo <= 3 ? 'text-[#EA7338]' : 'text-[#F4F6F9]'}>
                  {String(weapon.ammo).padStart(2, '0')}
                </span>
                <span className="mx-1 text-xs text-[#6B7482]">/</span>
                <span className="text-xs font-medium text-[#9CA5B4]">{weapon.reserveAmmo}</span>
              </div>

              {weapon.isReloading && (
                <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#EA7338]">
                  <RefreshCw className="h-2.5 w-2.5 animate-spin" aria-hidden="true" />
                  RLD
                </span>
              )}
            </div>

            {weapon.isReloading && (
              <div className="mt-1.5 h-1 w-full bg-[#191E26]">
                <div
                  className="h-full bg-[#EA7338] transition-[width] duration-75"
                  style={{ width: `${Math.min(100, Math.round(weapon.reloadProgress * 100))}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
