let heldUntil: Promise<void> | null = null;

export function holdResponses(): () => void {
    let release: () => void = () => undefined;
    const hold = new Promise<void>(resolve => {
        release = resolve;
    });
    heldUntil = hold;

    return () => {
        if (heldUntil === hold) heldUntil = null;
        release();
    };
}

export async function untilResponsesAllowed(): Promise<void> {
    if (heldUntil !== null) await heldUntil;
}
