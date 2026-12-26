import { Injectable, Logger } from '@nestjs/common';
import { mkdir, writeFile } from 'node:fs/promises';
import type { MailerService, SendMailInput } from './mail.types';

export function maskEmail(email: string): string {
  const [name, domain] = email.split('@');
  if (!name || !domain) return '***';
  const visible = name.slice(0, Math.min(3, name.length));
  return `${visible}${'*'.repeat(Math.max(3, name.length - visible.length))}@${domain}`;
}

@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger('Mail');

  async send(input: SendMailInput): Promise<void> {
    await mkdir('./tmp/mail', { recursive: true });
    const fileName =
      input.idempotencyKey?.replace(/[^a-zA-Z0-9-]/g, '-') ??
      Date.now().toString();
    await writeFile(`./tmp/mail/${fileName}.html`, input.html, 'utf8');
    await writeFile(`./tmp/mail/${fileName}.txt`, input.text, 'utf8');
    this.logger.log(
      `to=${maskEmail(input.to)} subject="${input.subject}" idempotencyKey=${input.idempotencyKey ?? 'none'}`,
    );
  }
}
