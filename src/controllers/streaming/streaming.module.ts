import { Module } from '@nestjs/common';
import { StreamingController } from './streaming.controller';
import { StreamingService } from './services/streaming.service';
import { WebTorrentService } from 'src/services/webtorrent/webtorrent.service';

@Module({
    controllers: [StreamingController],
    providers: [
        StreamingService,
        WebTorrentService,
    ],
})
export class StreamingModule {}
