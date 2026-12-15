import {View} from "react-native";
import {router} from "expo-router";
import {Text} from "@/components/ui/text";
import GamePlaysCard from "@/components/shared/GamePlaysCard";
import CardGrid from "@/components/shared/layout/CardGrid";
import PageContent from "@/components/shared/layout/PageContent";
import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import {SUPPORTED_GAMES} from "@/constants/games";
import useTheme from "@/hooks/useTheme";
import useSummary from "@/hooks/queries/useSummary";
import useUserData from "@/hooks/queries/useUserData";
import {getSeriesName, formatPlayTimeHours} from "@/services/game";
import {formatCount} from "@/lib/format-count";

export default function PlayCounts() {
    const {data, isPending, isError, error, refetch} = useSummary();
    const {data: userData} = useUserData();
    const theme = useTheme();

    if(isPending) {
        return <FullScreenLoader/>
    }

    if(isError) {
        return <ErrorScreen error={error} onRetry={refetch}/>
    }

    const totalCount = data.play_counts.reduce((total, item) => total + item.count, 0);
    const mostPlayedFirst = [...data.play_counts].sort((a, b) => b.count - a.count);

    return (
        <PageContent>
            <View className="px-1 pt-2.5 pb-3">
                <Text className="text-sm" style={{color: theme.icon}}>Total plays</Text>
                <Text className="font-mono font-bold text-4xl leading-[48px]">{formatCount(totalCount)}</Text>
                <Text className="text-sm" style={{color: theme.icon}}>
                    About {formatPlayTimeHours(data.play_counts)} hours of play time
                </Text>
            </View>
            <CardGrid>
                {mostPlayedFirst.map(({game, count}) => {
                    const supportedGame = SUPPORTED_GAMES.find(({series}) => series === game);
                    const canOpen = supportedGame !== undefined && !!userData?.profiles[game];
                    return (
                        <View key={game} className="p-1">
                            <GamePlaysCard
                                series={game}
                                title={supportedGame?.title ?? getSeriesName(game)}
                                count={count}
                                totalCount={totalCount}
                                onPress={canOpen ? () => router.push(supportedGame.href) : undefined}
                            />
                        </View>
                    );
                })}
            </CardGrid>
        </PageContent>
    )
}
