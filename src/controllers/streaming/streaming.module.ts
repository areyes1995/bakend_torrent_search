import { Module } from '@nestjs/common';
import { StreamingController } from './streaming.controller';
import { StreamingService } from './services/streaming.service';

@Module({
    controllers: [StreamingController],
    providers: [
        StreamingService
    ],
})
export class StreamingModule {}
