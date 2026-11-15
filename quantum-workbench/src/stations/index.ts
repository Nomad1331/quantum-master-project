import type { Engine } from '../engine/Engine';
import type { Station } from '../engine/types';
import { AnswerSpace } from './AnswerSpace';
import { Cliff } from './Cliff';
import { Cryostat } from './Cryostat';
import { Eavesdropper } from './Eavesdropper';
import { HeavyHex } from './HeavyHex';
import { OneQubit } from './OneQubit';
import { StreamCipher } from './StreamCipher';
import { Trojan } from './Trojan';

type Factory = (engine: Engine) => Station;

const FACTORIES: Record<string, Factory> = {
  'answer-space': (e) => new AnswerSpace(e),
  'one-qubit': (e) => new OneQubit(e),
  cryostat: (e) => new Cryostat(e),
  'heavy-hex': (e) => new HeavyHex(e),
  cliff: (e) => new Cliff(e),
  trojan: (e) => new Trojan(e),
  'stream-cipher': (e) => new StreamCipher(e),
  eavesdropper: (e) => new Eavesdropper(e),
};

export function createStation(id: string, engine: Engine): Station | null {
  const f = FACTORIES[id];
  return f ? f(engine) : null;
}
