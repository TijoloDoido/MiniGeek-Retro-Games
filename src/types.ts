export interface Game {
    id: string;
    title: string;
    imageUrl: string;
    romUrl: string;
    core?: string;
}

export interface Settings {
    password?: string;
}
