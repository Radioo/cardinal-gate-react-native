import * as React from "react"
import {SvgProps, SvgXml} from "react-native-svg"
import {LOGO_HEIGHT, LOGO_PATHS, LOGO_SIDE_COLORS, LOGO_TRIANGLE_COLOR, LOGO_WIDTH} from "@/constants/logo"
import {useColorScheme} from "@/hooks/useColorScheme"

function buildXml(sideColor: string) {
    return `
<svg viewBox="0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <path fill="${sideColor}" d="${LOGO_PATHS.left}"/>
    <path fill="${sideColor}" d="${LOGO_PATHS.right}"/>
    <path fill="${LOGO_TRIANGLE_COLOR}" d="${LOGO_PATHS.triangle}"/>
</svg>
`
}

const Logo = (props: SvgProps) => {
    const sideColor = useColorScheme() === "dark" ? LOGO_SIDE_COLORS.dark : LOGO_SIDE_COLORS.light
    const xml = React.useMemo(() => buildXml(sideColor), [sideColor])
    return <SvgXml xml={xml} {...props}/>
}
export default Logo
