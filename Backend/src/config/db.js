const mongoose = require('mongoose');
const dns = require('dns').promises;

async function convertSrvToStandard(uri) {
  // match: mongodb+srv://[user:pass@]host[/dbname][?options]
  const m = uri.match(/^mongodb\+srv:\/\/(?:(.+?)@)?([^/]+)(?:\/([^?]+))?(?:\?(.*))?$/);
  if (!m) return uri;

  const [, auth, host, dbname, query] = m;
  const clusterHost = host; // e.g., cluster0.dih5owh.mongodb.net

  // resolve SRV records
  const srvName = `_mongodb._tcp.${clusterHost}`;
  const records = await dns.resolveSrv(srvName);
  const hosts = records.map((r) => `${r.name}:${r.port}`).join(',');

  // build query string, ensure tls=true and retryWrites if not present
  const params = new URLSearchParams(query || '');
  if (!params.has('tls') && !params.has('ssl')) params.set('tls', 'true');
  if (!params.has('retryWrites')) params.set('retryWrites', 'true');
  if (!params.has('w')) params.set('w', 'majority');

  const authPart = auth ? `${auth}@` : '';
  const dbPart = dbname ? `/${dbname}` : '';

  return `mongodb://${authPart}${hosts}${dbPart}?${params.toString()}`;
}

const connectDB = async () => {
  let mongoUri = process.env.MONGO_URI;
  if (!mongoUri) throw new Error('MONGO_URI is missing. Add it to Backend/.env.');

  mongoose.set('strictQuery', true);

  const connectOptions = { serverSelectionTimeoutMS: 10000 };

  try {
    if (mongoUri.startsWith('mongodb+srv://')) {
      try {
        const standard = await convertSrvToStandard(mongoUri);
        console.log('Using converted standard MongoDB URI to avoid SRV issues');
        const masked = standard.replace(/:(.*?)@/, ':<password>@');
        console.log('Active MONGO_URI (masked):', masked);
        mongoUri = standard;
      } catch (e) {
        console.warn('SRV resolution failed locally, attempting original SRV URI:', e.message || e);
      }
    }

    const connection = await mongoose.connect(mongoUri, connectOptions);
    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (err) {
    console.error('MongoDB connection error:', err.message || err);
    if (err.message && err.message.includes('querySrv')) {
      console.error('SRV lookup failed. Possible causes:');
      console.error('- Network blocks DNS SRV lookups or outbound connections.');
      console.error('- Atlas IP whitelist does not include your current IP address.');
      console.error('\nSuggested actions: Add your IP in Atlas Network Access or allow 0.0.0.0/0 for testing.');
    }
    if (err.message && (err.message.includes('ECONNREFUSED') || err.message.includes('ENETUNREACH'))) {
      console.error('Network connection refused. Check VPN/firewall and outbound port 27017.');
    }
    // show masked URI for verification
    try { console.error('Active MONGO_URI (masked):', mongoUri.replace(/:(.*?)@/, ':<password>@')); } catch (e) {}
    throw err;
  }
};

module.exports = connectDB;
