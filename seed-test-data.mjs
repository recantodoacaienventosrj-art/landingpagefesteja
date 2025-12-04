import { createLead } from './server/db.ts';

const testLeads = [
  {
    nome: 'João Silva',
    telefone: '(21) 98765-4321',
    email: 'joao@example.com',
    dataEvento: new Date('2025-03-15').getTime(),
    quantidadeConvidados: 80,
    origem: 'landing_page_orcamento'
  },
  {
    nome: 'Maria Santos',
    telefone: '(21) 99876-5432',
    email: 'maria@example.com',
    dataEvento: new Date('2025-04-20').getTime(),
    quantidadeConvidados: 120,
    origem: 'landing_page_orcamento'
  },
  {
    nome: 'Pedro Oliveira',
    telefone: '(21) 97654-3210',
    email: 'pedro@example.com',
    dataEvento: new Date('2025-05-10').getTime(),
    quantidadeConvidados: 100,
    origem: 'landing_page_orcamento'
  },
  {
    nome: 'Ana Costa',
    telefone: '(21) 96543-2109',
    email: 'ana@example.com',
    dataEvento: new Date('2025-02-28').getTime(),
    quantidadeConvidados: 90,
    origem: 'landing_page_orcamento'
  },
  {
    nome: 'Carlos Ferreira',
    telefone: '(21) 95432-1098',
    email: 'carlos@example.com',
    dataEvento: new Date('2025-06-15').getTime(),
    quantidadeConvidados: 150,
    origem: 'landing_page_orcamento'
  }
];

async function seedTestData() {
  try {
    console.log('Iniciando seed de dados de teste...\n');
    
    for (const lead of testLeads) {
      const created = await createLead({
        nome: lead.nome,
        telefone: lead.telefone,
        email: lead.email,
        dataEvento: lead.dataEvento,
        quantidadeConvidados: lead.quantidadeConvidados,
        origem: lead.origem
      });
      
      if (created) {
        console.log(`✓ Lead criado: ${lead.nome} (ID: ${created.id})`);
      }
    }
    
    console.log('\n✅ Seed concluído com sucesso!');
    console.log('5 leads de teste foram criados no banco de dados.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar dados de teste:', error);
    process.exit(1);
  }
}

seedTestData();
