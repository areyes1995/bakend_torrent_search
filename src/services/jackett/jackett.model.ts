import { IsJSON, IsString, MinLength } from "class-validator";

export interface JackettModel{
    Results: Result
}

export interface Result {
    FirstSeen: string;
    Tracker: string;
    TrackerId: string;
    TrackerType: string;
    CategoryDesc: string;
    BlackholeLink: string | null;
    Title: string;
    Guid: string;
    Link: string;
    Details: string;
    PublishDate: string;
    Category: number[];
    Size: number;
    Files: any | null; // Se usa 'any' si no tienes información sobre el tipo
    Grabs: any | null; // Lo mismo aquí
    Description: string | null;
    RageID: string | null;
    TVDBId: string | null;
    Imdb: number;
    TMDb: string | null;
    TVMazeId: string | null;
    TraktId: string | null;
    DoubanId: string | null;
    Genres: string[] | null;
    Languages: string[];
    Subs: string[];
    Year: number | null;
    Author: string | null;
    BookTitle: string | null;
    Publisher: string | null;
    Artist: string | null;
    Album: string | null;
    Label: string | null;
    Track: string | null;
    Seeders: number;
    Peers: number;
    Poster: string;
    InfoHash: string | null;
    MagnetUri: string | null;
    MinimumRatio: number | null;
    MinimumSeedTime: number | null;
    DownloadVolumeFactor: number;
    UploadVolumeFactor: number;
    Gain: number;
  }
  