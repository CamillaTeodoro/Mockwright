# Modelos de dados

Criados na fase 3 em `projeto/src/app/core/modelos/` (um arquivo por grupo, reexportados por `index.ts`). São o contrato entre serviços, telas e componentes. Só tipos e constantes, sem lógica.

```ts
export type Tom = 'sucesso' | 'alerta' | 'erro' | 'info';

// Pedidos
export type SituacaoPedido = 'em-separacao' | 'em-transporte' | 'entregue' | 'cancelado';
export interface Pedido {
  numero: number;            // 10482, exibido como "#10482"
  cliente: string;
  data: string;              // ISO 8601, ex.: "2026-12-22T09:14:00"
  itens: number;
  pagamento: string;         // "Boleto 28 dias", "Pix", "Cartão de crédito"
  situacao: SituacaoPedido;
  total: number;             // em reais
}
export type ColunaOrdenavelPedido = 'numero' | 'cliente' | 'data' | 'total';
export interface OrdenacaoPedidos { coluna: ColunaOrdenavelPedido; direcao: 'asc' | 'desc'; }
export type PeriodoPedidos = '30-dias' | '7-dias' | 'este-ano';
export interface FiltrosPedidos { busca: string; situacao: SituacaoPedido | 'todas'; periodo: PeriodoPedidos; }
export interface ConsultaPedidos { pagina: number; tamanho: number; ordenacao: OrdenacaoPedidos; filtros: FiltrosPedidos; } // pagina começa em 0
export interface PaginaDe<T> { itens: T[]; total: number; }
export type ColunaOpcionalPedido = 'itens' | 'pagamento' | 'situacao';
export const FILTROS_PEDIDOS_PADRAO: FiltrosPedidos = { busca: '', situacao: 'todas', periodo: '30-dias' };
export const ORDENACAO_PEDIDOS_PADRAO: OrdenacaoPedidos = { coluna: 'data', direcao: 'desc' };

// Produtos
export type SituacaoEstoque = 'em-estoque' | 'estoque-baixo' | 'em-falta';
export interface Produto {
  sku: string;               // "10231"
  nome: string;
  categoria: string;         // "Grãos"
  preco: number;
  estoque: number;           // unidades
  percentualEstoque: number; // 0 a 100, largura da barra
  situacao: SituacaoEstoque;
  podeRepor: boolean;
  imagemUrl: string | null;
}
export type FiltroProdutos = 'todos' | 'em-falta' | string; // string = nome da categoria
export interface ConsultaProdutos { pagina: number; tamanho: number; filtro: FiltroProdutos; }
export interface ReposicaoPendente {
  sku: string; nome: string; imagemUrl: string | null; fornecedor: string;
  estoque: number; percentualEstoque: number; situacao: SituacaoEstoque;
  minimo: number; sugestaoCompra: number; previsao: string; // ISO, só data
}

// Painel
export interface IndicadorPainel {
  chave: 'faturamento' | 'pedidos' | 'itens-estoque' | 'produtos-em-falta';
  rotulo: string; valor: string;          // valor já formatado: "R$ 184.320"
  icone: string;                          // nome do Material Symbol
  tom: 'padrao' | 'erro';                 // cor do ícone
  variacaoTexto: string;                  // "12,4%" ou "5 itens"
  variacaoDirecao: 'sobe' | 'desce';      // seta ▲ ou ▼
  variacaoAvaliacao: 'boa' | 'ruim';      // cor verde ou vermelha
  variacaoComplemento: string;            // "em relação a novembro"
}
export interface PontoMensal { mes: string; valor: number; }   // mes: "jan" … "dez"
export interface FaturamentoMensal { anoAtual: number; anoAnterior: number; atual: PontoMensal[]; anterior: PontoMensal[]; } // 12 pontos cada
export interface FatiaSituacao { situacao: SituacaoPedido; percentual: number; }
export interface PedidosPorSituacao { total: number; fatias: FatiaSituacao[]; }
export interface VendaCategoria { categoria: string; valor: number; }
export interface DadosPainel {
  indicadores: IndicadorPainel[]; faturamento: FaturamentoMensal;
  pedidosPorSituacao: PedidosPorSituacao; vendasPorCategoria: VendaCategoria[]; ultimosPedidos: Pedido[];
}

// Novo pedido
export interface Cliente { id: string; nome: string; }
export type FormaPagamento = 'pix' | 'boleto' | 'cartao';
export interface ItemPedido { sku: string; nome: string; quantidade: number; precoUnitario: number; }
export interface DadosPedido {
  clienteId: string; email: string; dataEntrega: Date | null; desconto: number;
  pagamento: FormaPagamento; enviarConfirmacao: boolean; entregaAgendada: boolean;
  urgente: boolean; observacoes: string; anexo: File | null;
}
export interface NovoPedido extends DadosPedido { itens: ItemPedido[]; }

// Ajuda
export interface Atividade { id: string; titulo: string; detalhe: string; tom: Tom; } // detalhe: "Empório Serra Azul · há 2 horas"

// Sessão
export interface Usuario { nome: string; cargo: string; email: string; }

// Erro e carga
export interface ErroDados { mensagem: string; }
export type EstadoCarga = 'carregando' | 'pronto' | 'erro';
```

Rótulos fixos (constantes em `core/modelos/rotulos.ts`, marcados com `$localize`):

| Valor | Rótulo | Tom da etiqueta | Cor no gráfico |
|-------|--------|-----------------|----------------|
| em-separacao | Em separação | alerta | --cor-destaque |
| em-transporte | Em transporte | info | --cor-info |
| entregue | Entregue | sucesso | --cor-sucesso |
| cancelado | Cancelado | erro | --cor-erro |
| em-estoque | Em estoque | sucesso | — |
| estoque-baixo | Estoque baixo | alerta | — |
| em-falta | Em falta | erro | — |

Cor da barra de estoque por situação: `em-estoque` `--cor-sucesso`; `estoque-baixo` `--cor-destaque`; `em-falta` sem preenchimento (percentual 0).
