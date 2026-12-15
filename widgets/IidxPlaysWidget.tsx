import {Divider, HStack, RoundedRectangle, Spacer, Text, VStack} from "@expo/ui/swift-ui";
import {
    accessibilityElement,
    accessibilityHidden,
    accessibilityLabel,
    background,
    border,
    containerBackground,
    fixedSize,
    font,
    foregroundStyle,
    frame,
    kerning,
    lineLimit,
    padding,
    widgetURL,
} from "@expo/ui/swift-ui/modifiers";
import {createWidget, type WidgetEnvironment} from "expo-widgets";
import type {IidxWidgetConfiguration, IidxWidgetPlay, IidxWidgetProps, ThemedWidgetTint} from "@/types/iidx-widget";

type FontWeight = "regular" | "semibold" | "bold" | "heavy";

const IidxPlaysWidget = (props: IidxWidgetProps, environment: WidgetEnvironment<IidxWidgetConfiguration>) => {
    "widget";

    const isDark = environment.colorScheme === "dark";
    const family = environment.widgetFamily;
    const colors = isDark
        ? {background: "#151718", text: "#ecedee", muted: "#9ba1a6", grade: "#f5a45c", brand: "#f28b28"}
        : {background: "#ffffff", text: "#11181c", muted: "#5c6469", grade: "#b34a0a", brand: "#f28b28"};

    const configuration = environment.configuration;
    const chosen = configuration && configuration.account ? configuration.account : "Active";
    const accountId = chosen === "Active" ? props.activeAccountId : chosen;
    const account = accountId ? props.accounts[accountId] : undefined;

    const tintOf = (tint: ThemedWidgetTint) => (isDark ? tint.dark : tint.light);

    const label = (text: string, size: number, weight: FontWeight, color: string) => (
        <Text modifiers={[font({size: size, weight: weight}), foregroundStyle(color), lineLimit(1)]}>{text}</Text>
    );

    const fixedLabel = (text: string, size: number, weight: FontWeight, color: string) => (
        <Text modifiers={[font({size: size, weight: weight}), foregroundStyle(color), lineLimit(1), fixedSize()]}>{text}</Text>
    );

    const mono = (text: string, size: number, color: string) => (
        <Text modifiers={[font({size: size, weight: "bold", design: "monospaced"}), foregroundStyle(color), lineLimit(1), fixedSize()]}>
            {text}
        </Text>
    );

    const keys = (count: number, row: string) => (
        <HStack key={row} spacing={1}>
            {Array.from({length: count}, (_, index) => (
                <RoundedRectangle
                    key={row + index}
                    cornerRadius={0.6}
                    modifiers={[foregroundStyle(colors.brand), frame({width: 2.4, height: 4.8})]}
                />
            ))}
        </HStack>
    );

    const icon = (
        <VStack spacing={1} modifiers={[accessibilityHidden()]}>
            {keys(3, "top")}
            {keys(4, "bottom")}
        </VStack>
    );

    const time = (play: IidxWidgetPlay) => {
        if (!play.recordedAt) return "";
        const played = new Date(play.recordedAt);
        const today = environment.date ? environment.date : new Date();
        return played.toDateString() === today.toDateString()
            ? played.toLocaleTimeString(undefined, {hour: "2-digit", minute: "2-digit"})
            : played.toLocaleDateString(undefined, {day: "numeric", month: "short"});
    };

    const header = (name: string, trailing: string) => (
        <HStack spacing={5}>
            {icon}
            {label(name, 12, "semibold", colors.text)}
            <Spacer minLength={4}/>
            {fixedLabel(trailing, 11, "regular", colors.muted)}
        </HStack>
    );

    const link = "myapp://widget/iidx" + (account ? "?account=" + encodeURIComponent(accountId) : "");

    const rootModifiers = [
        frame({maxWidth: Infinity, maxHeight: Infinity, alignment: "topLeading"}),
        containerBackground(colors.background, "widget"),
        widgetURL(link),
    ];

    const message = (title: string, detail: string) => (
        <VStack alignment="leading" spacing={2} modifiers={rootModifiers}>
            {header(account ? account.label : "IIDX plays", "")}
            <Spacer minLength={4}/>
            <Text modifiers={[font({size: family === "systemSmall" ? 14 : 17, weight: "semibold"}), foregroundStyle(colors.text)]}>{title}</Text>
            <Text modifiers={[font({size: family === "systemSmall" ? 11 : 13}), foregroundStyle(colors.muted)]}>{detail}</Text>
        </VStack>
    );

    if (!account) {
        return chosen === "Active"
            ? message("Sign in to see your plays", "Tap to open Cardinal Gate.")
            : message("Account signed out", "Touch and hold to pick another account.");
    }
    if (account.status === "expired") return message("Sign in again to see your plays", "Tap to open Cardinal Gate.");
    if (account.status === "loading") return message("Plays not loaded yet", "Tap to open Cardinal Gate.");
    if (account.plays.length === 0) return message("No plays yet", "Your latest plays will show up here.");

    const latest = account.plays[0];
    const latestTime = time(latest);

    const spoken = (play: IidxWidgetPlay) =>
        [play.title, play.difficulty + " " + play.level, play.clearName, "grade " + play.grade, "score " + play.score].join(", ");

    const chart = (play: IidxWidgetPlay) =>
        mono(play.difficulty + " " + play.level, 11, tintOf(play.difficultyTint).text);

    const clearTag = (play: IidxWidgetPlay) => {
        const tint = tintOf(play.clearTint);
        return (
            <Text
                modifiers={[
                    font({size: 11, weight: "bold"}),
                    foregroundStyle(tint.text),
                    lineLimit(1),
                    fixedSize(),
                    padding({horizontal: 6, vertical: 2}),
                    background(tint.background),
                    border({content: tint.border, width: 1}),
                ]}
            >
                {play.clearName}
            </Text>
        );
    };

    const clearChip = (play: IidxWidgetPlay) => {
        const tint = tintOf(play.clearTint);
        return (
            <Text
                modifiers={[
                    font({size: 11, weight: "bold"}),
                    foregroundStyle(tint.text),
                    lineLimit(1),
                    frame({width: 27, height: 17}),
                    background(tint.background),
                    border({content: tint.border, width: 1}),
                ]}
            >
                {play.clearCode}
            </Text>
        );
    };

    const gradeText = (play: IidxWidgetPlay, size: number) => (
        <Text
            modifiers={[
                font({size: size, weight: "heavy"}),
                foregroundStyle(colors.grade),
                kerning(-1),
                lineLimit(1),
                fixedSize(),
            ]}
        >
            {play.grade}
        </Text>
    );

    const hero = (
        <VStack
            alignment="leading"
            spacing={0}
            modifiers={[
                frame({maxWidth: Infinity, maxHeight: Infinity, alignment: "topLeading"}),
                accessibilityElement("ignore"),
                accessibilityLabel(account.label + ", " + spoken(latest)),
            ]}
        >
            {header(account.label, latestTime)}
            <Text
                modifiers={[
                    font({size: 14, weight: "semibold"}),
                    foregroundStyle(colors.text),
                    lineLimit(2),
                    padding({top: 5, bottom: 2}),
                ]}
            >
                {latest.title}
            </Text>
            {chart(latest)}
            <Spacer minLength={0}/>
            <HStack alignment="lastTextBaseline" spacing={4}>
                {gradeText(latest, 28)}
                <Spacer minLength={0}/>
                {mono(latest.score, 15, colors.text)}
            </HStack>
            <HStack modifiers={[padding({top: 3})]}>{clearTag(latest)}</HStack>
        </VStack>
    );

    if (family === "systemSmall") {
        return <VStack modifiers={rootModifiers}>{hero}</VStack>;
    }

    const rowModifiers = (play: IidxWidgetPlay) => [
        frame({maxWidth: Infinity, maxHeight: Infinity, alignment: "leading"}),
        accessibilityElement("ignore"),
        accessibilityLabel(spoken(play)),
    ];

    if (family === "systemMedium") {
        return (
            <HStack spacing={14} modifiers={rootModifiers}>
                <VStack modifiers={[frame({width: 122})]}>{hero}</VStack>
                <Divider/>
                <VStack spacing={0} modifiers={[frame({maxWidth: Infinity, maxHeight: Infinity, alignment: "top"})]}>
                    {account.plays.slice(1, 6).map((play) => (
                        <HStack key={String(play.id)} spacing={7} modifiers={rowModifiers(play)}>
                            {mono(play.level, 11, tintOf(play.difficultyTint).text)}
                            {label(play.title, 12, "semibold", colors.text)}
                            <Spacer minLength={0}/>
                            {clearChip(play)}
                        </HStack>
                    ))}
                </VStack>
            </HStack>
        );
    }

    return (
        <VStack spacing={0} modifiers={rootModifiers}>
            {header(account.label, latestTime)}
            <HStack
                spacing={14}
                modifiers={[padding({top: 6, bottom: 8}), accessibilityElement("ignore"), accessibilityLabel(spoken(latest))]}
            >
                {gradeText(latest, 38)}
                <VStack alignment="leading" spacing={5}>
                    <HStack alignment="firstTextBaseline" spacing={8}>
                        {label(latest.title, 16, "semibold", colors.text)}
                        <Spacer minLength={0}/>
                        {mono(latest.score, 18, colors.text)}
                    </HStack>
                    <HStack spacing={8}>
                        {chart(latest)}
                        {clearTag(latest)}
                    </HStack>
                </VStack>
            </HStack>
            {account.plays.slice(1, 11).map((play) => (
                <VStack key={String(play.id)} spacing={0}>
                    <Divider/>
                    <HStack spacing={8} modifiers={rowModifiers(play)}>
                        {clearChip(play)}
                        {chart(play)}
                        {label(play.title, 13, "semibold", colors.text)}
                        <Spacer minLength={0}/>
                        {fixedLabel(play.grade, 11, "bold", colors.grade)}
                        {mono(play.score, 12, colors.text)}
                    </HStack>
                </VStack>
            ))}
        </VStack>
    );
};

export default createWidget<IidxWidgetProps, IidxWidgetConfiguration>("IidxPlaysWidget", IidxPlaysWidget, {
    activeAccountId: "",
    accounts: {},
});
