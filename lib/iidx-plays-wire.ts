import {IidxPlay} from "@/types/iidx-play";
import {IidxPlaysResponse} from "@/types/iidx-plays-response";

export type IidxPlaysWireResponse = Omit<IidxPlaysResponse, "plays"> & {
    plays: (Omit<IidxPlay, "title" | "recordedAt"> & {name: string; dts: string})[];
};

export function parseIidxPlays(wire: IidxPlaysWireResponse): IidxPlaysResponse {
    return {
        pages: wire.pages,
        plays: wire.plays.map(({name, dts, ...rest}) => ({...rest, title: name, recordedAt: dts})),
    };
}
