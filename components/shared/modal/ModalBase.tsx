import React from "react";
import {Dialog, DialogContent} from "@/components/ui/dialog";
import usePrimaryColorVars from "@/hooks/usePrimaryColorVars";

type ModalBaseProps = {
    children: React.ReactNode;
    visible: boolean;
    onRequestClose?: () => void;
}

export default function ModalBase({children, visible, onRequestClose}: ModalBaseProps) {
    const dynamicVars = usePrimaryColorVars();

    return (
        <Dialog open={visible} onOpenChange={(open) => {
            if (!open) onRequestClose?.();
        }}>
            <DialogContent style={dynamicVars}>
                {children}
            </DialogContent>
        </Dialog>
    )
}
