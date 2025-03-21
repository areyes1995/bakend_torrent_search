import { TraktvService } from "src/controllers/traktv/services/traktv.service";

class AddSeasonData {
    constructor(private readonly traktvService: TraktvService) {}

    async getSeason() {
        // const season = await this.traktvService.apiService.getShowsReference('tt2661044', 'seasons', true);
    }
}