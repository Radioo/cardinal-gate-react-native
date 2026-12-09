const DECIMAL_LEVEL_MIN = 100;
const DECIMAL_LEVEL_SCALE = 10;

export function formatSdvxLevel(level: number): string {
    if (level < DECIMAL_LEVEL_MIN) {
        return String(level);
    }

    const whole = Math.floor(level / DECIMAL_LEVEL_SCALE);
    const fraction = level % DECIMAL_LEVEL_SCALE;

    return fraction === 0 ? String(whole) : `${whole}.${fraction}`;
}
