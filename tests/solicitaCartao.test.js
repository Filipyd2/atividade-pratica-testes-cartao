// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'GRUPO 10';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Luiz Filipy Soares Da Silva',
  'Iago Ronan Almino Oliveira',
  'Jefferson Rodrigues De Oliveira',
  'Lucas Gabriel Correia Goncalves',
  'Marcelo dos Santos Alves',
  'Weber Fernandes da Silva'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

jest.mock('../src/consultaCliente', () => ({
  consultarInadimplencia: jest.fn()
}));

const { solicitarCartao } = require('../src/solicitaCartao');
const { consultarInadimplencia } = require('../src/consultaCliente');

describe('solicitarCartao', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('A. Validação da idade', () => {
    test('deve lançar exceção quando a idade for inferior a 18 anos', () => {
      expect(() => solicitarCartao('Ana Silva', 17, '12345678901', 3000)).toThrow(
        'Idade inválida'
      );
    });

    test('deve lançar exceção quando a idade não for um número inteiro', () => {
      expect(() =>
        solicitarCartao('Carlos Souza', 18.5, '12345678901', 3000)
      ).toThrow('Idade inválida');
    });

    test('não deve executar a consulta de inadimplência quando a idade for inválida', () => {
      expect(() => solicitarCartao('Ana Silva', 16, '12345678901', 3000)).toThrow(
        'Idade inválida'
      );
      expect(() =>
        solicitarCartao('Carlos Souza', 20.3, '12345678901', 3000)
      ).toThrow('Idade inválida');

      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });

    test('deve permitir prosseguir para análise quando a idade for igual a 18 anos', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao('João Lima', 18, '12345678901', 2000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
    });
  });

  describe('B. Consulta de inadimplência', () => {
    test('deve negar a solicitação quando o cliente for inadimplente', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao('Maria Alves', 30, '98765432100', 2500);

      expect(resultado).toEqual({
        nome: 'Maria Alves',
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Cliente possui inadimplência'
      });
    });

    test('deve encaminhar o CPF corretamente para a função de consulta', () => {
      consultarInadimplencia.mockReturnValue(false);
      const cpf = '11122233344';

      solicitarCartao('Pedro Costa', 25, cpf, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
    });

    test('deve impedir a aprovação por inadimplência mesmo com renda para cartão Premium', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao('Fernanda Dias', 40, '55566677788', 8000);

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe('Cliente possui inadimplência');
    });
  });

  describe('C. Análise da renda', () => {
    beforeEach(() => {
      consultarInadimplencia.mockReturnValue(false);
    });

    test('deve reprovar cliente adimplente com renda inferior a R$ 1.500', () => {
      const resultado = solicitarCartao('Lucas Rocha', 22, '12312312312', 1499.99);

      expect(resultado).toEqual({
        nome: 'Lucas Rocha',
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Renda insuficiente'
      });
    });

    test('deve aprovar modalidade Padrão com renda exatamente igual a R$ 1.500', () => {
      const resultado = solicitarCartao('Beatriz Melo', 28, '12312312312', 1500);

      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });

    test('deve aprovar modalidade Padrão com renda de R$ 4.999,99', () => {
      const resultado = solicitarCartao('Rafael Nunes', 32, '12312312312', 4999.99);

      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });

    test('deve aprovar modalidade Premium com renda exatamente igual a R$ 5.000', () => {
      const resultado = solicitarCartao('Camila Freitas', 35, '12312312312', 5000);

      expect(resultado.modalidade).toBe('Premium');
      expect(resultado.limite).toBe(10000);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });

    test('deve aprovar modalidade Premium com renda superior a R$ 5.000', () => {
      const resultado = solicitarCartao('Gustavo Pires', 45, '12312312312', 12000);

      expect(resultado.modalidade).toBe('Premium');
      expect(resultado.limite).toBe(10000);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });
  });

  describe('D. Retorno da função', () => {
    beforeEach(() => {
      consultarInadimplencia.mockReturnValue(false);
    });

    test('deve retornar um objeto contendo os campos nome, modalidade, limite e motivo', () => {
      const resultado = solicitarCartao('Julia Mendes', 27, '99988877766', 3500);

      expect(resultado).toHaveProperty('nome');
      expect(resultado).toHaveProperty('modalidade');
      expect(resultado).toHaveProperty('limite');
      expect(resultado).toHaveProperty('motivo');
    });

    test('deve remover espaços em branco no início e no final do nome', () => {
      const resultado = solicitarCartao(
        '   Mariana Oliveira   ',
        29,
        '99988877766',
        5500
      );

      expect(resultado.nome).toBe('Mariana Oliveira');
    });
  });
});