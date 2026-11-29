export type WorldActionCommand =
  | 'unlock_pulse_carbine'
  | 'boost_carbine_damage'
  | 'restore_substation_power'
  | 'open_security_gate'
  | 'flip_turrets_friendly'
  | 'reboot_courtyard_allies'
  | 'unseal_lab_hatch'
  | 'drop_boss_shield'
  | 'restore_central_core';

export interface WorldActionEffect {
  command: WorldActionCommand;
  headline: string;
  detail: string;
}

const ACTION_DESCRIPTIONS: Record<WorldActionCommand, Omit<WorldActionEffect, 'command'>> = {
  unlock_pulse_carbine: {
    headline: 'Pulse Carbine + Suit Vitals Upgraded',
    detail: 'Weapon unlocked (F or RMB+LMB to fire) and Max Health boosted to 120 HP!',
  },
  boost_carbine_damage: {
    headline: 'Carbine Output Overclocked (+10 DMG)',
    detail: 'Python power routine boosted projectile energy.',
  },
  restore_substation_power: {
    headline: 'Sector 01 Grid Online + Carbine Overclock',
    detail: 'Streetlights restored, Carbine +10 DMG, and +1 Reserve Energy Cell granted.',
  },
  open_security_gate: {
    headline: 'Northern Gate Open + Friendly Turrets',
    detail: 'Blast doors retracted, checkpoint turrets set friendly, +24 Reserve Ammo.',
  },
  flip_turrets_friendly: {
    headline: 'Turret IFF Reprogrammed',
    detail: 'Checkpoint turrets switched to friendly standby.',
  },
  reboot_courtyard_allies: {
    headline: 'Courtyard Units Online + Supply Drop',
    detail: 'Allies rebooted! +35 Health, +50 Energy, and +24 Reserve Ammo.',
  },
  unseal_lab_hatch: {
    headline: 'Lab Hatch Unsealed + Boss Shield Dropped',
    detail: 'Sentinel barrier disabled and Emergency Medkit (+40 HP) applied.',
  },
  drop_boss_shield: {
    headline: 'Sentinel Energy Shield Dropped',
    detail: 'Heavy guard unit is now vulnerable to Pulse Carbine fire.',
  },
  restore_central_core: {
    headline: 'Central Core Uplink Active',
    detail: 'Orbital network restored across Year 2095 and Exosuit 100% recharged.',
  },
};

export function resolveWorldAction(command: WorldActionCommand): WorldActionEffect {
  return {
    command,
    ...ACTION_DESCRIPTIONS[command],
  };
}

export function getCrystalGiftRewards(chapterId: number, lessonXp: number): string[] {
  switch (chapterId) {
    case 1:
      return [
        'Pulse Carbine Unlocked (12/48 Ammo)',
        '+20 Max Suit Health (120 HP & Full Heal)',
        `+${160 + lessonXp} Total XP + Beacon Key`,
      ];
    case 2:
      return [
        'Pulse Carbine Overclock (+10 Damage)',
        '+1 Reserve Energy Cell (Inventory)',
        `Sector Streetlights Online + ${200 + lessonXp} XP`,
      ];
    case 3:
      return [
        'Northern Security Gate Unlocked',
        'Checkpoint Turrets Reprogrammed Friendly',
        `+24 Reserve Ammo + ${220 + lessonXp} XP`,
      ];
    case 4:
      return [
        '+35 Suit Health & +50 Energy',
        '+24 Reserve Pulse Ammo',
        `Courtyard Allies Online + ${260 + lessonXp} XP`,
      ];
    case 5:
      return [
        'Sentinel Boss Energy Shield Disabled',
        'Emergency Medkit (+40 Suit Health)',
        `Underground Lab Unsealed + ${280 + lessonXp} XP`,
      ];
    case 6:
      return [
        'Full Exosuit Recharge (100% HP & Energy)',
        'Central Core Orbital Network Restored',
        `+${400 + lessonXp} XP + Campaign Mastery`,
      ];
    default:
      return [`+${lessonXp} Python XP`];
  }
}
