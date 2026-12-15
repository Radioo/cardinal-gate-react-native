import React from "react";
import {ColorProp, FlexWidget, TextWidget, WidgetRepresentation} from "react-native-android-widget";
import {ANDROID_WIDGET_PADDING, describePlay, formatPlayTime, getAndroidWidgetLayout} from "@/lib/android-iidx-widget";
import {ACTIVE_ACCOUNT_OPTION} from "@/lib/iidx-widget-data";
import {IidxWidgetPlay, IidxWidgetProps, ThemedWidgetTint, WidgetTint} from "@/types/iidx-widget";

const MONO_FONT = "JetBrainsMono_700Bold";

type Palette = Record<"background" | "text" | "muted" | "grade" | "brand" | "divider", ColorProp>;

const LIGHT: Palette = {
    background: "#ffffff",
    text: "#11181c",
    muted: "#5c6469",
    grade: "#b34a0a",
    brand: "#f28b28",
    divider: "#11181c1f",
};
const DARK: Palette = {
    background: "#151718",
    text: "#ecedee",
    muted: "#9ba1a6",
    grade: "#f5a45c",
    brand: "#f28b28",
    divider: "#ecedee24",
};

type Props = {
    data: IidxWidgetProps;
    chosenAccount: string;
    width: number;
    height: number;
    fontScale: number;
    isDark: boolean;
    now: Date;
};

type LabelOptions = {
    size: number;
    color: ColorProp;
    weight?: "400" | "600" | "700" | "800";
    mono?: boolean;
    lines?: number;
    letterSpacing?: number;
};

export default function AndroidIidxPlaysWidget({data, chosenAccount, width, height, fontScale, isDark, now}: Props) {
    const layout = getAndroidWidgetLayout(width, height, fontScale);
    const palette = isDark ? DARK : LIGHT;
    const followsActive = chosenAccount === ACTIVE_ACCOUNT_OPTION.value;
    const accountId = followsActive ? data.activeAccountId : chosenAccount;
    const account = data.accounts[accountId];
    const uri = `myapp://widget/iidx${account ? `?account=${encodeURIComponent(accountId)}` : ""}`;
    const scaled = (size: number) => size * layout.scale;
    const tintOf = (tint: ThemedWidgetTint): WidgetTint => isDark ? tint.dark : tint.light;

    const label = (text: string, {size, color, weight = "400", mono = false, lines = 1, letterSpacing}: LabelOptions) => (
        <TextWidget
            text={text}
            maxLines={lines}
            truncate="END"
            allowFontScaling={false}
            style={{
                fontSize: scaled(size),
                color,
                ...(mono ? {fontFamily: MONO_FONT} : {fontWeight: weight}),
                ...(letterSpacing === undefined ? {} : {letterSpacing}),
            }}
        />
    );

    const fill = (child: React.JSX.Element) => <FlexWidget style={{flex: 1}}>{child}</FlexWidget>;

    const gap = (size: number) => <FlexWidget style={{width: size, height: size}}/>;

    const keys = (count: number) => (
        <FlexWidget style={{flexDirection: "row", flexGap: 1}}>
            {Array.from({length: count}, (_, index) => (
                <FlexWidget key={index} style={{width: 2.4, height: 4.8, borderRadius: 0.6, backgroundColor: palette.brand}}/>
            ))}
        </FlexWidget>
    );

    const header = (name: string, trailing: string) => (
        <FlexWidget style={{width: "match_parent", flexDirection: "row", alignItems: "center"}}>
            <FlexWidget style={{alignItems: "center", flexGap: 1}}>
                {keys(3)}
                {keys(4)}
            </FlexWidget>
            {gap(5)}
            {fill(label(name, {size: 12, color: palette.text, weight: "600"}))}
            {label(trailing, {size: 11, color: palette.muted})}
        </FlexWidget>
    );

    const root = (accessibilityLabel: string, flexDirection: "row" | "column", ...children: React.JSX.Element[]) => (
        <FlexWidget
            clickAction="OPEN_URI"
            clickActionData={{uri}}
            accessibilityLabel={accessibilityLabel}
            style={{
                width: "match_parent",
                height: "match_parent",
                flexDirection,
                padding: ANDROID_WIDGET_PADDING,
                borderRadius: 24,
                backgroundColor: palette.background,
            }}
        >
            {children}
        </FlexWidget>
    );

    const message = (title: string, detail: string) => {
        const isSmall = layout.kind === "small";
        return root(
            `${title}. ${detail}`,
            "column",
            header(account?.label ?? "IIDX plays", ""),
            <FlexWidget style={{flex: 1, width: "match_parent", justifyContent: "flex-end"}}>
                {label(title, {size: isSmall ? 14 : 17, color: palette.text, weight: "600", lines: 3})}
                {gap(2)}
                {label(detail, {size: isSmall ? 11 : 13, color: palette.muted, lines: 3})}
            </FlexWidget>,
        );
    };

    if (!account) {
        return followsActive
            ? message("Sign in to see your plays", "Tap to open Cardinal Gate.")
            : message("Account signed out", "Touch and hold to pick another account.");
    }
    if (account.status === "expired") return message("Sign in again to see your plays", "Tap to open Cardinal Gate.");
    if (account.status === "loading") return message("Plays not loaded yet", "Tap to open Cardinal Gate.");
    if (account.plays.length === 0) return message("No plays yet", "Your latest plays will show up here.");

    const latest = account.plays[0];
    const latestTime = formatPlayTime(latest.recordedAt, now);
    const spoken = `${account.label}, ${describePlay(latest)}`;

    const chart = (play: IidxWidgetPlay) =>
        label(`${play.difficulty} ${play.level}`, {size: 11, color: tintOf(play.difficultyTint).text as ColorProp, mono: true});

    const clearTag = (play: IidxWidgetPlay, text: string, boxWidth?: number) => {
        const tint = tintOf(play.clearTint);
        return (
            <FlexWidget
                style={{
                    ...(boxWidth === undefined ? {paddingHorizontal: 6} : {width: scaled(boxWidth)}),
                    height: scaled(18),
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: tint.background as ColorProp,
                    borderWidth: 1,
                    borderColor: tint.border as ColorProp,
                }}
            >
                {label(text, {size: 10.5, color: tint.text as ColorProp, weight: "700"})}
            </FlexWidget>
        );
    };

    const grade = (play: IidxWidgetPlay, size: number) =>
        label(play.grade, {size, color: palette.grade, weight: "800", letterSpacing: -1});

    const hero = (
        <FlexWidget style={{width: "match_parent", height: "match_parent"}}>
            {header(account.label, latestTime)}
            {gap(4)}
            {label(latest.title, {size: 14, color: palette.text, weight: "600", lines: layout.titleLines})}
            {gap(1)}
            {chart(latest)}
            <FlexWidget style={{flex: 1, width: "match_parent", justifyContent: "flex-end"}}>
                <FlexWidget style={{width: "match_parent", flexDirection: "row", alignItems: "center"}}>
                    {fill(grade(latest, 28))}
                    {label(latest.score, {size: 15, color: palette.text, mono: true})}
                </FlexWidget>
                {layout.showClearTag && clearTag(latest, latest.clearName)}
            </FlexWidget>
        </FlexWidget>
    );

    if (layout.kind === "small") return root(spoken, "column", hero);

    const rows = account.plays.slice(1, 1 + layout.rows);

    if (layout.kind === "medium") {
        return root(
            spoken,
            "row",
            <FlexWidget style={{width: scaled(126), height: "match_parent"}}>{hero}</FlexWidget>,
            gap(ANDROID_WIDGET_PADDING),
            <FlexWidget style={{width: 1, height: "match_parent", backgroundColor: palette.divider}}/>,
            gap(ANDROID_WIDGET_PADDING),
            <FlexWidget style={{flex: 1, height: "match_parent"}}>
                {rows.map((play) => (
                    <FlexWidget
                        key={play.id}
                        style={{width: "match_parent", height: layout.rowHeight, flexDirection: "row", alignItems: "center"}}
                    >
                        {label(play.level, {size: 11, color: tintOf(play.difficultyTint).text as ColorProp, mono: true})}
                        {gap(7)}
                        {fill(label(play.title, {size: 12, color: palette.text, weight: "600"}))}
                        {gap(7)}
                        {clearTag(play, play.clearCode, 27)}
                    </FlexWidget>
                ))}
            </FlexWidget>,
        );
    }

    return root(
        spoken,
        "column",
        header(account.label, latestTime),
        <FlexWidget style={{width: "match_parent", flex: 1, flexDirection: "row", alignItems: "center"}}>
            {grade(latest, 38)}
            {gap(ANDROID_WIDGET_PADDING)}
            <FlexWidget style={{flex: 1}}>
                <FlexWidget style={{width: "match_parent", flexDirection: "row", alignItems: "center"}}>
                    {fill(label(latest.title, {size: 16, color: palette.text, weight: "600"}))}
                    {gap(8)}
                    {label(latest.score, {size: 18, color: palette.text, mono: true})}
                </FlexWidget>
                <FlexWidget style={{flexDirection: "row", alignItems: "center"}}>
                    {chart(latest)}
                    {gap(8)}
                    {clearTag(latest, latest.clearName)}
                </FlexWidget>
            </FlexWidget>
        </FlexWidget>,
        ...rows.map((play) => (
            <FlexWidget key={play.id} style={{width: "match_parent", height: layout.rowHeight}}>
                <FlexWidget style={{width: "match_parent", height: 1, backgroundColor: palette.divider}}/>
                <FlexWidget style={{width: "match_parent", flex: 1, flexDirection: "row", alignItems: "center"}}>
                    {clearTag(play, play.clearCode, 27)}
                    {gap(8)}
                    {chart(play)}
                    {gap(8)}
                    {fill(label(play.title, {size: 13, color: palette.text, weight: "600"}))}
                    {gap(8)}
                    {label(play.grade, {size: 11, color: palette.grade, weight: "700"})}
                    {gap(8)}
                    {label(play.score, {size: 12, color: palette.text, mono: true})}
                </FlexWidget>
            </FlexWidget>
        )),
    );
}

export function renderAndroidIidxWidget(props: Omit<Props, "isDark">): WidgetRepresentation {
    return {
        light: <AndroidIidxPlaysWidget {...props} isDark={false}/>,
        dark: <AndroidIidxPlaysWidget {...props} isDark/>,
    };
}
