import { ReadStream } from 'fs';

export class StreamUtils {
  /**
   * Reads a stream into a buffer.
   */
  static async readStreamToBuffer(readStream: ReadStream): Promise<Buffer> {
    const chunks: Buffer[] = [];

    readStream.setEncoding(null); // no encoding, chunks are Buffer

    for await (const chunk of readStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    // Cast here to avoid the TS incompatibility error
    return Buffer.concat(chunks as unknown as Uint8Array[]);
  }
}