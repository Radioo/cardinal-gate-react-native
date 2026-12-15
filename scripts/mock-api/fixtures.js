const {GD_SONGS, IIDX_SONGS, SDVX_SONGS} = require("./songs");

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

const DJ_NAMES = ["MOCK", "TIDAL", "NOVA", "ECHO", "PRISM"];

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

const IIDX_CLEAR_TYPES = ["FAILED", "ASSIST CLEAR", "EASY CLEAR", "CLEAR", "HARD CLEAR", "EX HARD CLEAR", "FULL COMBO"];
const IIDX_GRADES = ["F", "E", "D", "C", "B", "A", "AA", "AAA"];

function pickChart(songs, chartsOf, i) {
    const song = songs[i % songs.length];
    const charts = chartsOf(song);
    const rotation = i + Math.floor(i / songs.length);
    const [difficulty, chart] = charts[charts.length - 1 - (rotation % Math.min(3, charts.length))];
    return {song, difficulty, chart};
}

function iidxChartsOf(style) {
    return (song) => Object.entries(song.charts).filter(([difficulty]) => difficulty.startsWith(style));
}

function iidxPlay(i) {
    const {song, difficulty, chart} = pickChart(IIDX_SONGS, iidxChartsOf(i % 6 === 5 ? "DP" : "SP"), i);
    const notes = chart.notes;
    const perfect = Math.floor(notes * (0.55 + ((i * 13) % 40) / 100));
    const great = Math.floor((notes - perfect) * 0.7);
    const exScore = perfect * 2 + great;
    const percentage = (exScore / (notes * 2)) * 100;
    const clearType = IIDX_CLEAR_TYPES[i % IIDX_CLEAR_TYPES.length];
    return {
        id: 1000 + i,
        name: song.title,
        artist: song.artist,
        difficulty,
        level: chart.level,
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

function sdvxPlay(i) {
    const {song, difficulty, chart} = pickChart(SDVX_SONGS, (entry) => Object.entries(entry.levels), i);
    const clearType = SDVX_CLEAR_TYPES[i % SDVX_CLEAR_TYPES.length];
    const score = clearType === "PERFECT ULTIMATE CHAIN" ? 10_000_000 : 8_500_000 + ((i * 123_457) % 1_490_000);
    return {
        id: 2000 + i,
        title: song.title,
        artist: song.artist,
        difficulty,
        level: chart,
        score,
        ex_score: i % 4 === 0 ? null : 2000 + (i * 31) % 3000,
        clear_type: clearType,
        grade: sdvxGrade(score),
    };
}

const sdvxPlays = Array.from({length: 127}, (_, i) => sdvxPlay(i));

const GD_SONGS_PER_LIST = 25;

function gdSkillItems(types, offset) {
    const songs = GD_SONGS.filter((song) => types.every((type) => song.levels[type]));
    return Array.from({length: GD_SONGS_PER_LIST}, (_, i) => {
        const song = songs[(offset + i) % songs.length];
        const type = types[i % types.length];
        const charts = Object.entries(song.levels[type]);
        const [difficulty, level] = charts[charts.length - 1 - (i % 2)];
        const percentage = 7000 + ((i + offset) * 211) % 2900;
        return {
            music_id: 3000 + GD_SONGS.indexOf(song),
            skill: Math.floor(level * percentage * 20 / 10000),
            percentage,
            difficulty: {type, difficulty, level},
            title: song.title,
        };
    }).sort((a, b) => b.skill - a.skill);
}

function gdGameMode(types, offset) {
    const exist = gdSkillItems(types, offset);
    const fresh = gdSkillItems(types, offset + GD_SONGS_PER_LIST);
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
    DJ_NAMES,
    sdvxProfile,
    gdProfile,
    iidxPlays,
    sdvxPlays,
    gdSkill,
};
