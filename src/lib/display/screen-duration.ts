/** How long Display Studio previews each screen: the rotation's own durations, by tempo and playlist. */
import {
  DEFAULT_DISPLAY_PLAYLIST,
  DEFAULT_DISPLAY_TEMPO,
  type DisplayScreenId,
  type DisplaySettings,
  type Recognition,
} from '@/lib/contracts';
import { EXPRESSIONS } from '@/lib/catalog';
import { readingTotalDuration } from './reading-pages';

export type DisplayScreen =
  | 'garden'
  | 'featured'
  | 'cluster'
  | 'impact'
  | 'all-nine'
  | 'spotlight'
  | 'daily-practice'
  | 'one-kind-word'
  | 'everyday-peace'
  | 'peace-promise'
  | 'arrival'
  | 'milestone'
  | 'fallback'
  | 'quiet'
  | 'neutral';

const LEGACY_PLAYLIST: DisplayScreen[] = ['garden', 'featured', 'garden', 'impact', 'all-nine', 'cluster'];

function playlistScreen(id: DisplayScreenId): DisplayScreen {
  if (id === 'expressions') return 'all-nine';
  if (id === 'shared-expression') return 'cluster';
  return id;
}

function tempoMultiplier(tempo: DisplaySettings['tempo']): number {
  if (tempo === 'calm' || tempo === 'slow' || tempo === 'gentle') return 1.25;
  if (tempo === 'lively' || tempo === 'fast') return 0.85;
  return 1;
}

function hasModernPlaylist(settings: DisplaySettings): boolean {
  return Array.isArray(settings.playlist) && settings.playlist.length > 0;
}

function scheduledPlaylist(settings: DisplaySettings): DisplayScreen[] {
  if (!hasModernPlaylist(settings)) return LEGACY_PLAYLIST;
  const enabled = (settings.playlist ?? DEFAULT_DISPLAY_PLAYLIST).filter((entry) => entry.enabled);
  const garden = enabled.find((entry) => entry.id === 'garden');
  const otherScreens = enabled.filter((entry) => entry.id !== 'garden').map((entry) => playlistScreen(entry.id));
  if (!garden) return otherScreens.length ? otherScreens : ['garden'];
  if (!otherScreens.length) return ['garden'];
  const ordered = enabled.map((entry) => playlistScreen(entry.id));
  return ordered.flatMap((screen, index) => {
    const following = ordered[(index + 1) % ordered.length];
    return screen !== 'garden' && following !== 'garden' ? [screen, 'garden' as DisplayScreen] : [screen];
  });
}

function playlistEntry(settings: DisplaySettings, screen: DisplayScreen) {
  const id: DisplayScreenId | null = screen === 'all-nine'
    ? 'expressions'
    : screen === 'cluster'
      ? 'shared-expression'
      : screen === 'garden' || screen === 'featured' || screen === 'impact' || screen === 'spotlight' || screen === 'daily-practice' || screen === 'one-kind-word' || screen === 'everyday-peace' || screen === 'peace-promise'
        ? screen
        : null;
  return id ? settings.playlist?.find((entry) => entry.id === id) : undefined;
}

export function durationFor(screen: DisplayScreen, settings: DisplaySettings, selected?: Recognition): number {
  const baseSeconds = screen === 'garden' ? (hasModernPlaylist(settings) ? 24 : 20) : screen === 'fallback' ? 20 : screen === 'milestone' ? 8 : 12;
  const entry = playlistEntry(settings, screen);
  const overrideSeconds = entry?.durationSeconds
    ?? (screen === 'all-nine' ? settings.durationOverrides?.expressions : screen === 'cluster' ? settings.durationOverrides?.['shared-expression'] : settings.durationOverrides?.[screen as DisplayScreenId]);
  const gardenDefault = screen === 'garden' && hasModernPlaylist(settings) && overrideSeconds === undefined
    ? (() => {
      const stories = scheduledPlaylist(settings).filter(item => item !== 'garden');
      return stories.length ? Math.max(baseSeconds, 2 * stories.reduce((sum, item) => sum + durationFor(item, settings), 0) / stories.length / 1_000 / tempoMultiplier(settings.tempo ?? DEFAULT_DISPLAY_TEMPO)) : baseSeconds;
    })() : baseSeconds;
  const baseMs = Math.max(12_000, (overrideSeconds ?? gardenDefault) * 1_000 * tempoMultiplier(settings.tempo ?? DEFAULT_DISPLAY_TEMPO));
  if (screen === 'featured') {
    return selected ? Math.max(baseMs, readingTotalDuration(selected)) : baseMs;
  }
  const readingFloor = screen === 'all-nine'
    ? Math.ceil(EXPRESSIONS.map(item => `${item.phrase} ${item.principle}`).join(' ').split(/\s+/).length / 3) * 1_000 + 4_000
    : screen === 'spotlight'
      ? Math.max(...EXPRESSIONS.map(item => Math.ceil(`${item.phrase} ${item.principle} ${item.example ?? ''}`.split(/\s+/).length / 3))) * 1_000 + 4_000
      : screen === 'everyday-peace' ? 24_000
        : screen === 'peace-promise' || screen === 'daily-practice' ? 18_000
          : screen === 'cluster' ? 22_000 : 12_000;
  return Math.round(Math.max(baseMs, readingFloor));
}
