import {useState} from "react";
import {View} from "react-native";
import GdSkillSongs from "@/components/gd/GdSkillSongs";
import GdSkillTotals from "@/components/gd/GdSkillTotals";
import EmptyState from "@/components/shared/feedback/EmptyState";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import TabScreenInset from "@/components/shared/layout/TabScreenInset";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {MAX_CONTENT_WIDTH} from "@/constants/layout";
import {GdGameMode} from "@/enums/gd-game-mode";
import useGdProfile from "@/hooks/queries/useGdProfile";
import useGdSkill from "@/hooks/queries/useGdSkill";

function VersionSkill({version}: {version: number}) {
    const [mode, setMode] = useState(GdGameMode.DRUM_MANIA);
    const {data, isPending, isError, error, refetch} = useGdSkill(version);

    if (isError) return <ErrorScreen error={error} onRetry={refetch}/>;
    if (isPending) return <FullScreenLoader/>;

    return (
        <>
            <View className="px-2.5 pb-1">
                <GdSkillTotals data={data} selectedMode={mode} onSelectMode={setMode}/>
            </View>
            <GdSkillSongs key={mode} songs={data.skill_data[mode]}/>
        </>
    );
}

export default function Skill() {
    const [selectedGameIndex, setSelectedGameIndex] = useState(0);
    const profileQuery = useGdProfile();

    if (profileQuery.isPending) return <FullScreenLoader/>;
    if (profileQuery.isError) return <ErrorScreen error={profileQuery.error} onRetry={profileQuery.refetch}/>;

    const games = profileQuery.data.games;
    const selectedGame = games[selectedGameIndex];
    if (!selectedGame) return <EmptyState/>;

    return (
        <TabScreenInset edges={["top"]} style={{flex: 1, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center"}}>
            <View className="p-2.5">
                <Select
                    value={{value: selectedGameIndex.toString(), label: selectedGame.name}}
                    onValueChange={(option) => {
                        if (option) setSelectedGameIndex(Number(option.value));
                    }}
                >
                    <SelectTrigger accessibilityLabel="Game version">
                        <SelectValue placeholder="Select version"/>
                    </SelectTrigger>
                    <SelectContent>
                        {games.map((game, index) => (
                            <SelectItem key={index.toString()} value={index.toString()} label={game.name}/>
                        ))}
                    </SelectContent>
                </Select>
            </View>
            <VersionSkill version={selectedGame.version}/>
        </TabScreenInset>
    );
}
