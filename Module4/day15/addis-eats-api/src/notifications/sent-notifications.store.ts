import { Injectable } from '@nestjs/common';

export interface SentNotificationsStore {
  reserve(key: string): boolean;
  release(key: string): void;
  record(key: string): void;
  has(key: string): boolean;
}

@Injectable()
export class InMemorySentNotificationsStore implements SentNotificationsStore {
  private readonly reserved = new Set<string>();
  private readonly sent = new Set<string>();

  reserve(key: string): boolean {
    if (this.reserved.has(key) || this.sent.has(key)) return false;
    this.reserved.add(key);
    return true;
  }

  release(key: string): void {
    this.reserved.delete(key);
  }

  record(key: string): void {
    this.reserved.delete(key);
    this.sent.add(key);
  }

  has(key: string): boolean {
    return this.sent.has(key);
  }
}
