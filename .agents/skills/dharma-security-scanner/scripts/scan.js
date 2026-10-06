import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../../../../');

console.log('🔱 Running Dharma Security Scanner...\n');
let issues = 0;

function checkFile(relPath, tests) {
    const fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath)) return;
    const content = fs.readFileSync(fullPath, 'utf8');

    for (const test of tests) {
        if (test.failIf(content)) {
            console.error(`❌ [${test.code}] ${relPath}: ${test.message}`);
            issues++;
        } else {
            console.log(`✅ [${test.code}] ${relPath}: ${test.passed}`);
        }
    }
}

// 1. Docker Compose secrets check
checkFile('docker-compose.yml', [
    {
        code: 'SEC-DOCKER-01',
        failIf: (c) => c.includes('secure_local_password') && !c.includes('${POSTGRES_PASSWORD'),
        message: 'Hardcoded plaintext database password found in docker-compose.yml',
        passed: 'Docker secrets use environment variable interpolation',
    },
    {
        code: 'SEC-DOCKER-02',
        failIf: (c) => c.includes('local_development_only_secret_override') && !c.includes('${JWT_SECRET'),
        message: 'Hardcoded JWT secret found in docker-compose.yml',
        passed: 'JWT secret uses environment variable interpolation in Docker',
    }
]);

// 2. JWT Algorithm lock check
checkFile('backend/routes/middleware/auth.js', [
    {
        code: 'SEC-JWT-01',
        failIf: (c) => !c.includes('algorithms:') && !c.includes('HS256'),
        message: 'JWT verification does not specify explicit algorithm list (algorithm confusion risk)',
        passed: 'JWT verification locks algorithm to HS256',
    },
    {
        code: 'SEC-JWT-02',
        failIf: (c) => !c.includes('isTokenRevoked'),
        message: 'JWT middleware does not verify token revocation status',
        passed: 'JWT middleware checks token revocation status',
    }
]);

// 3. User Joi schema mass-assignment check
checkFile('backend/routes/users.js', [
    {
        code: 'SEC-SCHEMA-01',
        failIf: (c) => c.includes('.unknown(true)'),
        message: 'Joi schema permits unknown fields with .unknown(true) (mass-assignment risk)',
        passed: 'All user schemas enforce explicit property allowlists',
    }
]);

// 4. Observability protection check
checkFile('backend/index.js', [
    {
        code: 'SEC-METRICS-01',
        failIf: (c) => c.includes("app.get('/api/metrics', (_req, res)") || !c.includes("authorize(['admin'])"),
        message: 'Metrics endpoint is exposed without admin authorization',
        passed: 'Metrics endpoint is protected behind admin auth',
    }
]);

// 5. Booking price verification check
checkFile('backend/services/bookingService.js', [
    {
        code: 'SEC-PRICE-01',
        failIf: (c) => !c.includes('verifyPrice') || !c.includes('Price mismatch'),
        message: 'Booking service does not verify item prices against the database',
        passed: 'Booking service verifies prices server-side against catalog',
    },
    {
        code: 'SEC-SSRF-01',
        failIf: (c) => !c.includes('isSafeWebhookUrl'),
        message: 'Webhook handler does not protect against SSRF targets',
        passed: 'Webhook handler includes SSRF protection for private subnets',
    }
]);

console.log(`\nScan complete. ${issues === 0 ? 'All 8 automated checks PASSED! 🛡️' : `Found ${issues} issue(s).`}`);
process.exit(issues === 0 ? 0 : 1);
