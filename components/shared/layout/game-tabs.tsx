import type {ReactNode} from "react";
import type {AndroidSymbol, SFSymbol} from "expo-symbols";
import {List, User} from "lucide-react-native";

type SymbolStates<T> = T | {default: T; selected: T};

export type GameTab = {
    name: string;
    title: string;
    icon: (color: string) => ReactNode;
    sf: SymbolStates<SFSymbol>;
    md: SymbolStates<AndroidSymbol>;
};

export type GameTabLayoutProps = {
    tabs?: GameTab[];
};

export const DEFAULT_GAME_TABS: GameTab[] = [
    {
        name: "profile",
        title: "Profile",
        icon: (color) => <User size={24} color={color} />,
        sf: {default: "person", selected: "person.fill"},
        md: "person",
    },
    {
        name: "plays",
        title: "Plays",
        icon: (color) => <List size={24} color={color} />,
        sf: "list.bullet",
        md: "format_list_bulleted",
    },
];
