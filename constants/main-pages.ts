export const MAIN_PAGES = [
    {name: "home", title: "Home"},
    {name: "iidx", title: "beatmania IIDX"},
    {name: "sdvx", title: "SOUND VOLTEX"},
    {name: "gd", title: "GITADORA"},
    {name: "settings", title: "Settings"},
    {name: "logout", title: "Logout"},
] as const;

export function getMainPageTitle(pathname: string): string {
    const pageName = pathname.split("/")[2];
    return MAIN_PAGES.find(({name}) => name === pageName)?.title ?? "";
}
