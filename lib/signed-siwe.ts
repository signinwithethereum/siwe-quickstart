import { SiweMessage } from '@signinwithethereum/siwe'

// Require the original signed bytes. The 4.1 parser validates calendar dates
// but can accept timestamps that JavaScript Date cannot represent.
export function parseSignedSiwe(raw: unknown): SiweMessage {
  if (typeof raw !== 'string') throw new Error('Expected a signed SIWE string')
  const message = new SiweMessage(raw)
  if (message.prepareMessage() !== raw)
    throw new Error('SIWE message changed during parsing')
  for (const time of [
    message.issuedAt,
    message.expirationTime,
    message.notBefore,
  ]) {
    if (time !== undefined && !Number.isFinite(Date.parse(time))) {
      throw new Error('Invalid SIWE timestamp')
    }
  }
  return message
}
