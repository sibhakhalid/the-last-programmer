export type WorldActionCommand =
  | 'unlock_pulse_carbine'
  | 'boost_carbine_damage'
  | 'restore_substation_power'
  | 'open_security_gate'
  | 'extend_conduit_bridge'
  | 'flip_turrets_friendly'
  | 'reboot_courtyard_allies'
  | 'raise_watchtower'
  | 'unseal_lab_hatch'
  | 'drop_boss_shield'
  | 'cool_east_vents'
  | 'deploy_oop_defense_tower'
  | 'restore_central_core';

export interface WorldActionEffect {
  command: WorldActionCommand;
  headline: string;
  detail: string;
}

const ACTION_DESCRIPTIONS: Record<WorldActionCommand, Omit<WorldActionEffect, 'command'>> = {
  unlock_pulse_carbine: {
    headline: 'SOS Relay Upright · Pulse Carbine Online',
    detail: 'Emergency beacon raised, Pulse Carbine deployed, and Max Suit Health set to 120 HP.',
  },
  boost_carbine_damage: {
    headline: 'Carbine Output Overclocked (+10 DMG)',
    detail: 'Pulse weapon capacitor boosted.',
  },
  restore_substation_power: {
    headline: 'Power Tower Restored · West Grid Online',
    detail: 'Transformer tower straightened, live arc cleared, streetlights lit, +10 Carbine DMG.',
  },
  open_security_gate: {
    headline: 'Blast Gate Open · Friendly Turrets',
    detail: 'Twin blast doors retracted, checkpoint turrets set friendly, +24 Reserve Ammo.',
  },
  extend_conduit_bridge: {
    headline: 'Laser Fence Dropped · Catwalk Extended',
    detail: 'Northwest Supply Alcove unsealed with +10 Carbine DMG & Reserve Energy Cell.',
  },
  flip_turrets_friendly: {
    headline: 'Turret IFF Reprogrammed',
    detail: 'Checkpoint turrets switched to friendly standby.',
  },
  reboot_courtyard_allies: {
    headline: 'Fallen Robots Restored & Active',
    detail: 'All 3 Maintenance Bots powered upright! +25 Health, +40 Energy & +24 Reserve Ammo.',
  },
  raise_watchtower: {
    headline: 'Telemetry Watchtower Operational',
    detail: 'Radar mast raised vertical with live scan sweep! +35 Health & +50 Energy.',
  },
  unseal_lab_hatch: {
    headline: 'Sentinel Shield Shattered · Vault Hatch Open',
    detail: 'Vault Sentinel Mech shield disabled, subterranean hatch opened, +40 HP Medkit applied.',
  },
  drop_boss_shield: {
    headline: 'Sentinel Energy Shield Dropped',
    detail: 'Vault Sentinel Mech is now vulnerable to Pulse Carbine fire.',
  },
  cool_east_vents: {
    headline: 'East Thermal Grid Stabilized',
    detail: 'Steam eruptions neutralized, East streetlights online, +10 Carbine DMG & Reserve Cell.',
  },
  deploy_oop_defense_tower: {
    headline: 'OOP Defense Tower Deployed',
    detail: 'Twin plasma defense cannons online! +30 Health & +24 Reserve Ammo.',
  },
  restore_central_core: {
    headline: 'Central Comm Spire Straightened · Uplink Active',
    detail: '22m Spire restored skyward and Exosuit 100% recharged across Year 2095.',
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
        'SOS Relay Mast Rises & Activates',
        'Pulse Carbine Unlocked (12/48 Ammo)',
        `+20 Max Suit Health (120 HP) · +${160 + lessonXp} XP`,
      ];
    case 2:
      return [
        'Power Tower Winches Upright & Stops Arc Hazard',
        'Sector Streetlights Switched Online',
        `Carbine +10 DMG & Reserve Cell · +${190 + lessonXp} XP`,
      ];
    case 3:
      return [
        'Northern Blast Gate Slides Open',
        'Checkpoint Turrets Reprogrammed Friendly',
        `+24 Reserve Ammo · +${210 + lessonXp} XP`,
      ];
    case 4:
      return [
        'Laser Barrier Drops & Catwalk Bridge Extends',
        'Hidden NW Supply Vault Unlocked',
        `Carbine +10 DMG & Reserve Cell · +${230 + lessonXp} XP`,
      ];
    case 5:
      return [
        '3 Slumped Courtyard Robots Power Upright',
        '+25 Suit Health & +40 Suit Energy',
        `+24 Reserve Ammo · +${250 + lessonXp} XP`,
      ];
    case 6:
      return [
        'Tilted Watchtower Winches Vertical & Dish Scans',
        '+35 Suit Health & +50 Suit Energy',
        `+${270 + lessonXp} Total XP`,
      ];
    case 7:
      return [
        'Vault Sentinel Shield Shatters Immediately',
        'Underground Vault Hatch Hinges Open',
        `Emergency Medkit (+40 HP) · +${290 + lessonXp} XP`,
      ];
    case 8:
      return [
        'Overheating East Steam Vents Cool Down',
        'East Boulevard Streetlights Online',
        `Carbine +10 DMG & Reserve Cell · +${310 + lessonXp} XP`,
      ];
    case 9:
      return [
        'OOP Defense Tower Deploys Twin Cannons',
        '+30 Suit Health & +24 Reserve Ammo',
        `+${340 + lessonXp} Total XP`,
      ];
    case 10:
      return [
        'Broken 22m Comm Spire Repairs Upright',
        'Orbital Restoration Beam Fires Into Sky',
        `Full Exosuit Recharge · +${450 + lessonXp} XP`,
      ];
    default:
      return [`+${lessonXp} Python XP`];
  }
}
