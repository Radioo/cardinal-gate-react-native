const PAGE_SIZE = 10;

const userData = {
    account_id: 1,
    username: "mockuser",
    developer: true,
    profiles: {
        iidx: 12345678,
        sdvx: 87654321,
        ddr: null,
        nst: null,
        popn: null,
        jubeat: null,
        rb: null,
        msc: null,
        bs: null,
        gd: 11223344,
        deac: null,
    },
};

const summary = {
    play_counts: [
        {game: "iidx", count: 1234},
        {game: "sdvx", count: 876},
        {game: "gd", count: 321},
        {game: "ddr", count: 42},
        {game: "popn", count: 268},
        {game: "jubeat", count: 194},
        {game: "nst", count: 137},
        {game: "rb", count: 85},
        {game: "msc", count: 61},
        {game: "bs", count: 23},
        {game: "deac", count: 4},
    ],
};

const iidxProfile = {
    iidx_id: 12345678,
    dj_name: "MOCK",
    sp_play_count: 1180,
    dp_play_count: 54,
    sp_class: 10,
    dp_class: 4,
    key_count: 2456789,
    scratch_count: 98765,
    games: [{name: "beatmania IIDX 32 Pinky Crush", version: 32}],
};

const sdvxProfile = {
    id: 87654321,
    name: "VOLTEXER",
    skill_level: "IMPERIAL IV",
    volforce: {
        name: "IMPERIAL IV",
        threshold: 20,
        class: "imperial",
        version: 6,
        formattedValue: "20.123",
    },
    games: [{name: "SOUND VOLTEX EXCEED GEAR", version: 6}],
};

const gdProfile = {
    name: "GITAMOCK",
    games: [
        {name: "GITADORA GALAXY WAVE DELTA", version: 11},
        {name: "GITADORA GALAXY WAVE", version: 10},
    ],
};

const IIDX_DIFFICULTIES = ["SPN", "SPH", "SPA", "SPL", "DPH", "DPA"];
const IIDX_CLEAR_TYPES = ["FAILED", "ASSIST CLEAR", "EASY CLEAR", "CLEAR", "HARD CLEAR", "EX HARD CLEAR", "FULL COMBO"];
const IIDX_GRADES = ["F", "E", "D", "C", "B", "A", "AA", "AAA"];

const SONG_TITLES = [
    "Ω",
    "The Unbearable Lightness of Falling Through Seventeen Consecutive Midnight Skylines",
    "Neon Drift",
    "夜明けのプリズムと七色のメロディー",
    "SUPERCALIFRAGILISTICEXPIALIDOCIOUSHYPERSPEEDREMIXEXTENDED",
    "Hz",
    "Glass Cathedral (Extended Mix)",
    "Re:Boot ~ Phase 03 ~",
    "When The Last Satellite Sings Her Lullaby To An Empty Ocean [Long Version]",
    "Tidal",
    "電脳少女は今日もバグってる",
    "Ascension to the 128th Floor",
    "Prism Overload!!",
    "†Crimson Requiem†",
    "Velocity",
    "Midnight Express Bound For Nowhere In Particular",
    "∞ Loop",
    "Starlit Parade",
];

const ARTIST_NAMES = [
    "DJ Mock",
    "Lumina Collective feat. The Seventeen Voices of the Northern Harbor Choir",
    "kaz",
    "星野ミライ × Project:CRYSTAL",
    "Y",
    "Sora Takahashi vs. Neon Arcade Orchestra",
    "M.O.C.K.",
    "The Extraordinarily Long-Named Synthesizer Ensemble of Greater Tokyo",
    "Rin",
    "nora feat. echo",
];

function songTitle(i) {
    return SONG_TITLES[i % SONG_TITLES.length];
}

function artistName(i) {
    return ARTIST_NAMES[(i * 7) % ARTIST_NAMES.length];
}

function iidxPlay(i) {
    const notes = 800 + (i * 37) % 1200;
    const perfect = Math.floor(notes * (0.55 + ((i * 13) % 40) / 100));
    const great = Math.floor((notes - perfect) * 0.7);
    const exScore = perfect * 2 + great;
    const percentage = (exScore / (notes * 2)) * 100;
    const clearType = IIDX_CLEAR_TYPES[i % IIDX_CLEAR_TYPES.length];
    return {
        id: 1000 + i,
        name: songTitle(i),
        artist: artistName(i),
        difficulty: IIDX_DIFFICULTIES[i % IIDX_DIFFICULTIES.length],
        level: 5 + (i % 8),
        clear_type: clearType,
        dead: clearType === "FAILED",
        ex_score: exScore,
        perfect_count: perfect,
        great_count: great,
        grade: IIDX_GRADES[Math.max(0, Math.min(IIDX_GRADES.length - 1, Math.floor(percentage * 9 / 100) - 1))],
        percentage,
        miss_count: i % 5 === 0 ? null : (i * 7) % 60,
        has_score_card: i % 3 === 0,
        dts: new Date(Date.UTC(2026, 11, 1, 20, 0, 0) - i * 3600_000).toISOString(),
    };
}

const iidxPlays = Array.from({length: 155}, (_, i) => iidxPlay(i));

const SDVX_DIFFICULTIES = ["NOV", "ADV", "EXH", "MXM", "INF", "GRV", "HVN", "VVD", "XCD"];
const SDVX_CLEAR_TYPES = ["PLAYED", "CLEAR", "EXCESSIVE CLEAR", "MAXXIVE CLEAR", "ULTIMATE CHAIN", "PERFECT ULTIMATE CHAIN"];

function sdvxGrade(score) {
    if (score >= 9_900_000) return "S";
    if (score >= 9_800_000) return "AAA+";
    if (score >= 9_700_000) return "AAA";
    if (score >= 9_500_000) return "AA+";
    if (score >= 9_300_000) return "AA";
    if (score >= 9_000_000) return "A+";
    if (score >= 8_700_000) return "A";
    return "B";
}

const SDVX_LEVELS = [12, 170, 175, 182, 15, 189, 200, 181, 165, 18, 184, 190, 187, 143, 195, 183, 20, 186, 158, 188, 172, 185, 192, 16, 178, 199, 180];

function sdvxPlay(i) {
    const clearType = SDVX_CLEAR_TYPES[i % SDVX_CLEAR_TYPES.length];
    const score = clearType === "PERFECT ULTIMATE CHAIN" ? 10_000_000 : 8_500_000 + ((i * 123_457) % 1_490_000);
    return {
        id: 2000 + i,
        title: songTitle(i + 5),
        artist: artistName(i + 2),
        difficulty: SDVX_DIFFICULTIES[i % SDVX_DIFFICULTIES.length],
        level: SDVX_LEVELS[i % SDVX_LEVELS.length],
        score,
        ex_score: i % 4 === 0 ? null : 2000 + (i * 31) % 3000,
        clear_type: clearType,
        grade: sdvxGrade(score),
    };
}

const sdvxPlays = Array.from({length: 127}, (_, i) => sdvxPlay(i));

const GD_DIFFICULTIES = ["BASIC", "ADVANCED", "EXTREME", "MASTER"];

function gdSkillItems(count, types, offset) {
    return Array.from({length: count}, (_, i) => {
        const level = 500 + ((i + offset) * 37) % 450;
        const percentage = 7000 + ((i + offset) * 211) % 3000;
        return {
            music_id: 3000 + offset + i,
            skill: Math.floor(level * percentage * 20 / 10000),
            percentage,
            difficulty: {type: types[i % types.length], difficulty: GD_DIFFICULTIES[(i + offset) % GD_DIFFICULTIES.length], level},
            title: songTitle(offset + i),
        };
    }).sort((a, b) => b.skill - a.skill);
}

function gdGameMode(types, offset) {
    const exist = gdSkillItems(25, types, offset);
    const fresh = gdSkillItems(25, types, offset + 100);
    const skill = [...exist, ...fresh].reduce((total, item) => total + item.skill, 0);
    return {skill, all_music_skill: Math.floor(skill * 1.4), exist, new: fresh};
}

function gdSkill(version) {
    return {
        skill_data: {
            dm: gdGameMode(["DRUM"], version * 7),
            gf: gdGameMode(["GUITAR", "BASS", "GUITAR"], version * 11),
        },
    };
}

module.exports = {
    PAGE_SIZE,
    userData,
    summary,
    iidxProfile,
    sdvxProfile,
    gdProfile,
    iidxPlays,
    sdvxPlays,
    gdSkill,
};
