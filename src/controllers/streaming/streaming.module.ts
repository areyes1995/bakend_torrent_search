import { Module } from '@nestjs/common';
import { StreamingController } from './streaming.controller';
import { StreamingService } from './services/streaming.service';
import { TorrentStreamService } from 'src/services/webtorrent/torrentStream.service';
import { TorrentServiceReader } from 'src/services/webtorrent/torrentStreamReader.service';

@Module({
    controllers: [StreamingController],
    providers: [
        StreamingService,
        TorrentStreamService,
        TorrentServiceReader,
    ],
})
export class StreamingModule {}
