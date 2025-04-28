import { Module } from '@nestjs/common';
import { StreamingController } from './streaming.controller';
import { StreamingService } from './services/streaming.service';
import { TorrentStreamService } from 'src/services/webtorrent/torrentStream.service';

@Module({
    controllers: [StreamingController],
    providers: [
        StreamingService,
        TorrentStreamService
    ],
})
export class StreamingModule {}
