import { Module } from '@nestjs/common';
import { StreamingController } from './streaming.controller';
import { StreamingService } from './services/streaming.service';
import { TorrentService } from 'src/services/webtorrent/webtorrent.service';

@Module({
    controllers: [StreamingController],
    providers: [
        StreamingService,
        TorrentService
    ],
})
export class StreamingModule {}
