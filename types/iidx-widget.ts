export type WidgetTint = {
    text: string;
    background: string;
    border: string;
};

export type ThemedWidgetTint = {
    light: WidgetTint;
    dark: WidgetTint;
};

export type IidxWidgetPlay = {
    id: number;
    title: string;
    difficulty: string;
    level: string;
    difficultyTint: ThemedWidgetTint;
    clearCode: string;
    clearName: string;
    clearTint: ThemedWidgetTint;
    grade: string;
    score: string;
    recordedAt: number;
};

export type IidxWidgetAccount = {
    label: string;
    djName: string;
    status: "loading" | "ready" | "expired";
    plays: IidxWidgetPlay[];
};

export type IidxWidgetProps = {
    activeAccountId: string;
    accounts: Record<string, IidxWidgetAccount>;
};

export type IidxWidgetConfiguration = {
    account?: string | null;
};
