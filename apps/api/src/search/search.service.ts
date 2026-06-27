import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeiliSearch } from 'meilisearch';

const INDEX = 'cars';

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private client: MeiliSearch | null = null;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('MEILI_HOST');
    if (host) {
      this.client = new MeiliSearch({
        host,
        apiKey: this.config.get('MEILI_MASTER_KEY'),
      });
    }
  }

  async onModuleInit() {
    if (!this.client) return;
    try {
      await this.client.createIndex(INDEX, { primaryKey: 'id' });
      await this.client.index(INDEX).updateSearchableAttributes([
        'title',
        'make',
        'model',
        'internalCode',
        'vin',
      ]);
      await this.client.index(INDEX).updateFilterableAttributes(['status', 'tenantId', 'isWholesale']);
      this.logger.log('Meilisearch index ready');
    } catch {
      this.logger.warn('Meilisearch init skipped');
    }
  }

  enabled() {
    return !!this.client;
  }

  async indexCar(doc: Record<string, unknown>) {
    if (!this.client) return;
    await this.client.index(INDEX).addDocuments([doc]);
  }

  async removeCar(id: string) {
    if (!this.client) return;
    await this.client.index(INDEX).deleteDocument(id);
  }

  async search(q: string, filters?: { status?: string; tenantId?: string }, limit = 20) {
    if (!this.client) return null;
    const filter: string[] = [];
    if (filters?.status) filter.push(`status = "${filters.status}"`);
    if (filters?.tenantId) filter.push(`tenantId = "${filters.tenantId}"`);
    const result = await this.client.index(INDEX).search(q, {
      limit,
      filter: filter.length ? filter.join(' AND ') : undefined,
    });
    return result.hits;
  }
}
