import {View} from "react-native";
import GdSkillTotals from "@/components/gd/GdSkillTotals";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import {Text} from "@/components/ui/text";
import useGdSkill from "@/hooks/queries/useGdSkill";
import useTheme from "@/hooks/useTheme";
import {Game} from "@/types/game";

const LOADER_HEIGHT = 110;

export default function GdLatestSkill({game}: {game: Game}) {
    const {data, isPending, isError, error, refetch} = useGdSkill(game.version);
    const theme = useTheme();

    if (isPending) return <FullScreenLoader style={{height: LOADER_HEIGHT}}/>;
    if (isError) return <ErrorScreen error={error} onRetry={refetch}/>;

    return (
        <View className="p-1 gap-2">
            <Text className="text-[12px] leading-4" style={{color: theme.icon}}>{game.name}</Text>
            <GdSkillTotals data={data}/>
        </View>
    );
}
