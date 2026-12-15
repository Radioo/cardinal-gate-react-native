import type {Href} from "expo-router";
import {Series} from "@/enums/series";

export type SupportedGame = {
    series: Series;
    title: string;
    href: Href;
    matchPrefix: string;
};

export const SUPPORTED_GAMES: readonly SupportedGame[] = [
    {series: Series.IIDX, title: "beatmania IIDX", href: "/main/iidx/profile", matchPrefix: "/main/iidx"},
    {series: Series.SDVX, title: "SOUND VOLTEX", href: "/main/sdvx/profile", matchPrefix: "/main/sdvx"},
    {series: Series.GD, title: "GITADORA", href: "/main/gd/profile", matchPrefix: "/main/gd"},
];
