import { MongoClient } from 'mongodb';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;

let db;

async function connectToMongoDB() {
  if (db) return db;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI não está definida nas variáveis de ambiente');
  }

  try {
    console.log('🔍 Conectando ao MongoDB...');
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db('sosdente');
    console.log('✅ Conectado ao MongoDB Atlas');
    
    // Criar índices
    await db.collection('analytics_events').createIndex({ timestamp: -1 });
    await db.collection('analytics_events').createIndex({ sessionId: 1 });
    await db.collection('analytics_events').createIndex({ eventType: 1 });
    
    return db;
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    throw error;
  }
}

// Código ISO do país (ex.: 'BR') vindo da borda da Vercel; null se indisponível
// (desenvolvimento local, proxy sem o cabeçalho, país desconhecido 'XX').
export function paisDaRequisicao(req) {
  const bruto = req.headers && req.headers['x-vercel-ip-country'];
  const codigo = String(Array.isArray(bruto) ? bruto[0] : bruto || '').trim().toUpperCase();
  return /^[A-Z]{2}$/.test(codigo) && codigo !== 'XX' ? codigo : null;
}

// Acessos por país: cada visita ao app (sessionId) conta uma vez. Visitas ao próprio
// painel (/dashboard) ficam de fora, para o orientador não inflar o número.
export function pipelineAcessosPorPais(startDate, endDate) {
  const match = {};
  if (startDate || endDate) {
    match.timestamp = {};
    if (startDate) match.timestamp.$gte = new Date(startDate).toISOString();
    if (endDate) match.timestamp.$lte = new Date(endDate).toISOString();
  }
  return [
    { $match: match },
    {
      $group: {
        _id: '$sessionId',
        country: { $max: '$country' },
        events: { $sum: 1 },
        isAdmin: {
          $max: {
            $cond: [{ $and: [{ $eq: ['$eventType', 'page_view'] }, { $eq: ['$data.page', '/dashboard'] }] }, 1, 0],
          },
        },
      },
    },
    { $match: { isAdmin: 0 } },
    { $group: { _id: { $ifNull: ['$country', 'unknown'] }, accesses: { $sum: 1 }, events: { $sum: '$events' } } },
    { $sort: { accesses: -1, _id: 1 } },
    { $project: { _id: 0, country: '$_id', accesses: 1, events: 1 } },
  ];
}

export default async function handler(req, res) {
  console.log('🚀 API Route chamada:', req.method, req.url);
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    console.log('✅ OPTIONS request respondida');
    res.status(200).end();
    return;
  }

  try {
    console.log('🔍 Conectando ao MongoDB...');
    const database = await connectToMongoDB();
    console.log('✅ MongoDB conectado com sucesso');

    if (req.method === 'POST') {
      // Salvar evento
      const event = req.body;
      
      if (!event.id || !event.timestamp || !event.eventType || !event.sessionId) {
        return res.status(400).json({ 
          error: 'Dados obrigatórios ausentes',
          required: ['id', 'timestamp', 'eventType', 'sessionId']
        });
      }

      // Campos de texto livre podem conter dados pessoais: nunca são gravados
      // (cobre também versões antigas do app que ainda os enviem).
      if (event.data && typeof event.data === 'object') {
        delete event.data.accidentLocation;
        delete event.data.observations;
        delete event.data.location;
      }

      event.receivedAt = new Date().toISOString();

      // O IP NUNCA é gravado (LGPD). Descartamos qualquer valor que o cliente envie
      // e guardamos apenas o código do PAÍS, que a própria Vercel deduz do IP no
      // momento do acesso (cabeçalho x-vercel-ip-country). Valor enviado pelo
      // cliente é ignorado, para ninguém forjar o país.
      delete event.ipAddress;
      delete event.location;
      event.country = paisDaRequisicao(req);
      
      const result = await database.collection('analytics_events').insertOne(event);
      
      console.log(`📊 Evento salvo: ${event.eventType} - Session: ${event.sessionId}`);
      
      res.status(201).json({ 
        success: true, 
        id: result.insertedId,
        message: 'Evento salvo com sucesso'
      });

    } else if (req.method === 'GET') {
      // Buscar eventos
      const { 
        limit = 1000, 
        offset = 0, 
        eventType, 
        sessionId,
        startDate,
        endDate 
      } = req.query;

      if (req.query.view === 'countries') {
        const porPais = await database.collection('analytics_events')
          .aggregate(pipelineAcessosPorPais(startDate, endDate))
          .toArray();
        return res.json(porPais);
      }

      const filter = {};
      
      if (eventType) filter.eventType = eventType;
      if (sessionId) filter.sessionId = sessionId;
      
      if (startDate || endDate) {
        filter.timestamp = {};
        if (startDate) filter.timestamp.$gte = new Date(startDate).toISOString();
        if (endDate) filter.timestamp.$lte = new Date(endDate).toISOString();
      }

      const events = await database.collection('analytics_events')
        .find(filter)
        .sort({ timestamp: -1 })
        .limit(parseInt(limit))
        .skip(parseInt(offset))
        .toArray();

      console.log(`📊 Buscados ${events.length} eventos`);
      res.json(events);

    } else {
      res.status(405).json({ error: 'Método não permitido' });
    }

  } catch (error) {
    console.error('❌ Erro na API:', error);
    console.error('❌ Stack trace:', error.stack);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message,
      stack: error.stack
    });
  }
}
