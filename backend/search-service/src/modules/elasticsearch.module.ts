import { DynamicModule, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

@Module({})
export class ElasticsearchModule {
  static register(): DynamicModule {
    return {
      module: ElasticsearchModule,
      providers: [
        {
          provide: 'ELASTICSEARCH_CLIENT',
          inject: [ConfigService],
          useFactory: (configService: ConfigService): Client => {
            const url = configService.getOrThrow<string>('elasticsearch.url');

            return new Client({ node: url });
          },
        },
      ],
      exports: ['ELASTICSEARCH_CLIENT'],
    };
  }
}
