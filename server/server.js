const app = require('./app');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('\n🚀 ────────────────────────────────────────');
  console.log(`   Nexon AI server running on port ${PORT}`);
  console.log(`   Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   GROQ_MODEL: ${process.env.GROQ_MODEL || 'openai/gpt-oss-20b'}`);
  console.log(`   GROQ_API_KEY: ${process.env.GROQ_API_KEY ? '✅ set' : '❌ MISSING'}`);
  console.log(`   TAVILY_API_KEY: ${process.env.TAVILY_API_KEY ? '✅ set' : '❌ MISSING (web search disabled)'}`);
  console.log('──────────────────────────────────────────\n');
});
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Nexon AI server running on port ${PORT}`);
});
// ---------- PROCESS-LEVEL ERROR HANDLERS ----------
process.on('uncaughtException', (err) => {
  console.error('\n💥 UNCAUGHT EXCEPTION:', err);
  console.error('Stack:', err.stack);
});

process.on('unhandledRejection', (reason) => {
  console.error('\n💥 UNHANDLED REJECTION:', reason);
});

process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, closing server...');
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received, closing server...');
  server.close(() => process.exit(0));
});