#!/usr/bin/env node

const http = require("node:http");
const fs = require("node:fs");
const fixtures = require("./fixtures");

const PORT = Number(process.env.MOCK_API_PORT ?? 4010);
const DELAY_MS = Number(process.env.MOCK_API_DELAY ?? 300);
const MAX_PER_PAGE = 200;
const API_PATH = "/api/old_api";
const TOKEN_PREFIX = "mock-token:";
const SCREENSHOT_PNG = fs.readFileSync(require.resolve("../../public/icon-512.png"));

let sessionExpired = false;

const CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "CG-Token, Content-Type",
};

function send(res, status, body, contentType = "application/json") {
    const payload = contentType === "application/json" ? JSON.stringify(body) : body;
    res.writeHead(status, {...CORS_HEADERS, "Content-Type": contentType});
    res.end(payload);
}

function parsePositiveInteger(value) {
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 ? number : null;
}

function playsPage(items, pageValue, url) {
    const page = parsePositiveInteger(pageValue ?? 1);
    if (!page) return [400, {error: "Invalid page"}];
    const requestedPerPage = parsePositiveInteger(url.searchParams.get("per_page") ?? fixtures.PAGE_SIZE);
    if (!requestedPerPage) return [400, {error: "Invalid per_page"}];
    const perPage = Math.min(requestedPerPage, MAX_PER_PAGE);
    const start = (page - 1) * perPage;
    return [200, {
        pages: Math.max(1, Math.ceil(items.length / perPage)),
        plays: items.slice(start, start + perPage),
    }];
}

function readBody(req) {
    return new Promise((resolve) => {
        let data = "";
        req.on("data", (chunk) => { data += chunk; });
        req.on("end", () => resolve(data));
    });
}

function tokenFor(username) {
    return TOKEN_PREFIX + encodeURIComponent(username);
}

function usernameFromToken(token) {
    if (typeof token !== "string" || !token.startsWith(TOKEN_PREFIX)) return null;
    try {
        return decodeURIComponent(token.slice(TOKEN_PREFIX.length)) || null;
    } catch {
        return null;
    }
}

function accountIdFor(username) {
    let hash = 0;
    for (const char of username) hash = (hash * 31 + char.codePointAt(0)) % 1_000_000;
    return hash + 1;
}

function djNameFor(username) {
    return fixtures.DJ_NAMES[accountIdFor(username) % fixtures.DJ_NAMES.length];
}

const routes = [
    [/^\/api2\/me$/, (m, url, username) => [200, {...fixtures.userData, account_id: accountIdFor(username), username}]],
    [/^\/api2\/summary$/, () => [200, fixtures.summary]],
    [/^\/api2\/iidx\/profile$/, (m, url, username) => [200, {...fixtures.iidxProfile, dj_name: djNameFor(username)}]],
    [/^\/api2\/iidx\/plays\/(\d+)$/, (m, url) => playsPage(fixtures.iidxPlays, m[1], url)],
    [/^\/api2\/iidx\/chart_screenshot\/(\d+)\.png$/, () => [200, SCREENSHOT_PNG, "image/png"]],
    [/^\/api2\/sdvx\/profile$/, () => [200, fixtures.sdvxProfile]],
    [/^\/api2\/sdvx\/plays$/, (m, url) => playsPage(fixtures.sdvxPlays, url.searchParams.get("page"), url)],
    [/^\/api2\/gd\/profile$/, () => [200, fixtures.gdProfile]],
    [/^\/api2\/gd\/skill\/(\d+)$/, (m) => {
        const version = Number(m[1]);
        const known = fixtures.gdProfile.games.some((game) => game.version === version);
        return known ? [200, fixtures.gdSkill(version)] : [404, {error: `Unknown GD version ${version}`}];
    }],
];

async function handle(req, res) {
    const url = new URL(req.url, "http://localhost");
    const pathname = url.pathname.startsWith(`${API_PATH}/`) ? url.pathname.slice(API_PATH.length) : url.pathname;

    if (req.method === "OPTIONS") {
        res.writeHead(204, CORS_HEADERS);
        res.end();
        return;
    }

    if (req.method === "POST" && pathname === "/__mock/expire") {
        sessionExpired = true;
        return send(res, 200, {ok: true});
    }
    if (req.method === "POST" && pathname === "/__mock/reset") {
        sessionExpired = false;
        return send(res, 200, {ok: true});
    }

    if (req.method === "POST" && pathname === "/api2/authorize") {
        let body;
        try {
            body = JSON.parse(await readBody(req));
        } catch {
            return send(res, 400, {error: "Invalid JSON body"});
        }
        if (!body.username || body.username === "fail") {
            return send(res, 400, {error: "Invalid username or password"});
        }
        sessionExpired = false;
        return send(res, 200, {account_id: accountIdFor(body.username), token: tokenFor(body.username)});
    }

    if (req.method !== "GET") return send(res, 405, {error: "Method not allowed"});

    for (const [pattern, handler] of routes) {
        const match = pathname.match(pattern);
        if (!match) continue;
        const username = usernameFromToken(req.headers["cg-token"]);
        if (sessionExpired || username === null) {
            sessionExpired = false;
            return send(res, 401, {error: "Unauthorized"});
        }
        const [status, body, contentType] = handler(match, url, username);
        return send(res, status, body, contentType);
    }

    return send(res, 404, {error: `No mock for ${req.method} ${pathname}`});
}

const server = http.createServer((req, res) => {
    const started = Date.now();
    res.on("finish", () => {
        console.log(`${req.method} ${req.url} -> ${res.statusCode} (${Date.now() - started}ms)`);
    });
    setTimeout(() => {
        handle(req, res).catch((error) => {
            console.error(error);
            if (!res.headersSent) send(res, 500, {error: "Mock server error"});
        });
    }, req.method === "OPTIONS" ? 0 : DELAY_MS);
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Mock API listening on http://localhost:${PORT} (delay ${DELAY_MS}ms)`);
    console.log("In a development build, add an account on the \"Mock\" environment.");
});
