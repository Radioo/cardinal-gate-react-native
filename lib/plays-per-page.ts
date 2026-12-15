import {PAGINATION_HEIGHT, PLAY_ROW_HEIGHT, PLAYS_MIN_COLUMN_WIDTH} from "@/constants/layout";

const API_DEFAULT_PER_PAGE = 10;
const API_MAX_PER_PAGE = 200;

export function getNumColumns(width: number): number {
    return Math.max(1, Math.floor(width / PLAYS_MIN_COLUMN_WIDTH));
}

export type PlaysFit = {perPage: number; topInset: number};

export function fitPlays({width, height}: {width: number; height: number}): PlaysFit {
    const columns = getNumColumns(width);
    const maxRows = Math.max(1, Math.floor(API_MAX_PER_PAGE / columns));
    const listHeight = height - PAGINATION_HEIGHT;
    const rows = Math.min(maxRows, Math.max(1, Math.floor(listHeight / PLAY_ROW_HEIGHT)));
    const unusedHeight = Math.max(0, listHeight - rows * PLAY_ROW_HEIGHT);
    return {perPage: columns * rows, topInset: Math.floor(unusedHeight / 2)};
}

export function getPageAfterResize(page: number, from = API_DEFAULT_PER_PAGE, to = API_DEFAULT_PER_PAGE): number {
    const firstPlayIndex = (page - 1) * from;
    return Math.floor(firstPlayIndex / to) + 1;
}
