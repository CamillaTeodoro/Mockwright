import { ErroDados } from '../../modelos';
import { ConfigMock } from '../config';

/** Simula a chamada remota: espera `atrasoMs` e então falha ou executa `produzir`. */
export function responder<T>(config: ConfigMock, produzir: () => T): Promise<T> {
  return new Promise<T>((resolver, rejeitar) => {
    setTimeout(() => {
      try {
        if (config.falhar) {
          throw { mensagem: $localize`Falha simulada.` } satisfies ErroDados;
        }
        resolver(produzir());
      } catch (erro) {
        rejeitar(erro);
      }
    }, config.atrasoMs);
  });
}
