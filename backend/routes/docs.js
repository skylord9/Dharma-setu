import express from 'express';
import { readFile } from 'node:fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { standardResponse, errorResponse } from '../middleware/responseHandler.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../');

// Catalog of all engineering specifications
export const DOCS_CATALOG = [
    {
        id: '01_VISION_DOCUMENT',
        title: '01. Vision Document',
        subtitle: 'Digital Public Infrastructure (DPI) Positioning & Strategy',
        phase: 'Phase 1: Product Strategy',
        phaseNum: 1,
        filename: '01_VISION_DOCUMENT.md',
        path: 'project_docs/01_VISION_DOCUMENT.md',
        category: 'Strategy',
        tags: ['Vision', 'DPI', 'Market Analysis', 'Roadmap']
    },
    {
        id: '02_BRD',
        title: '02. Business Requirements Document (BRD)',
        subtitle: 'Commercial Models, Stakeholder RACI & Financial Forecasts',
        phase: 'Phase 1: Product Strategy',
        phaseNum: 1,
        filename: '02_BRD.md',
        path: 'project_docs/02_BRD.md',
        category: 'Business',
        tags: ['BRD', 'Revenue', 'RACI', 'Compliance']
    },
    {
        id: '03_PRD',
        title: '03. Product Requirements Document (PRD)',
        subtitle: '50+ Feature Epics & User Stories across 8 Modules',
        phase: 'Phase 1: Product Strategy',
        phaseNum: 1,
        filename: '03_PRD.md',
        path: 'project_docs/03_PRD.md',
        category: 'Product',
        tags: ['PRD', 'User Stories', 'Acceptance Criteria']
    },
    {
        id: '04_SRS',
        title: '04. Software Requirements Specification (SRS)',
        subtitle: 'IEEE 830 Functional & Non-Functional System Standards',
        phase: 'Phase 2: Architecture & Algorithms',
        phaseNum: 2,
        filename: '04_SRS.md',
        path: 'project_docs/04_SRS.md',
        category: 'Requirements',
        tags: ['SRS', 'IEEE 830', 'Security Standards', 'SLA']
    },
    {
        id: '05_HLD',
        title: '05. High-Level Design (HLD)',
        subtitle: 'Distributed Micro-Modular Topology & Sequence Flows',
        phase: 'Phase 2: Architecture & Algorithms',
        phaseNum: 2,
        filename: '05_HLD.md',
        path: 'project_docs/05_HLD.md',
        category: 'Architecture',
        tags: ['HLD', 'Topology', 'Data Flow', 'Integration']
    },
    {
        id: '06_LLD',
        title: '06. Low-Level Design (LLD)',
        subtitle: 'Component Blueprints & 4 Patent Engine Pseudocode',
        phase: 'Phase 2: Architecture & Algorithms',
        phaseNum: 2,
        filename: '06_LLD.md',
        path: 'project_docs/06_LLD.md',
        category: 'Architecture',
        tags: ['LLD', 'Service Layer', 'Patent Engines', 'Algorithms']
    },
    {
        id: '07_ERD',
        title: '07. Entity Relationship Diagram (ERD)',
        subtitle: '22+ Relational Schemas, Constraints & Indexes',
        phase: 'Phase 2: Architecture & Algorithms',
        phaseNum: 2,
        filename: '07_ERD.md',
        path: 'project_docs/07_ERD.md',
        category: 'Database',
        tags: ['ERD', 'PostgreSQL', 'Schemas', 'Indexes']
    },
    {
        id: '08_API_SPECIFICATION',
        title: '08. REST API Specification',
        subtitle: 'Full OpenAPI Specs for 13 Route Controllers & Error Protocol',
        phase: 'Phase 3: Interfaces & UI/UX',
        phaseNum: 3,
        filename: '08_API_SPECIFICATION.md',
        path: 'project_docs/08_API_SPECIFICATION.md',
        category: 'API',
        tags: ['API', 'REST', 'Endpoints', 'OpenAPI']
    },
    {
        id: '09_UI_UX_SPECIFICATION',
        title: '09. UI/UX Design System Specification',
        subtitle: 'Divine Design Tokens, 27 Views, 37 Modals & Micro-Animations',
        phase: 'Phase 3: Interfaces & UI/UX',
        phaseNum: 3,
        filename: '09_UI_UX_SPECIFICATION.md',
        path: 'project_docs/09_UI_UX_SPECIFICATION.md',
        category: 'Design',
        tags: ['UI/UX', 'Design System', 'Themes', 'Motion']
    },
    {
        id: '10_THREAT_MODEL',
        title: '10. Security Threat Model',
        subtitle: 'STRIDE Analysis, OWASP Top 10 Mitigations & RBAC',
        phase: 'Phase 4: Security & Testing',
        phaseNum: 4,
        filename: '10_THREAT_MODEL.md',
        path: 'project_docs/10_THREAT_MODEL.md',
        category: 'Security',
        tags: ['STRIDE', 'OWASP', 'Threats', 'Hardening']
    },
    {
        id: '11_TEST_PLAN',
        title: '11. Quality Assurance Test Plan',
        subtitle: 'Test Strategies, CI Check Pipeline & Coverage Targets',
        phase: 'Phase 4: Security & Testing',
        phaseNum: 4,
        filename: '11_TEST_PLAN.md',
        path: 'project_docs/11_TEST_PLAN.md',
        category: 'Testing',
        tags: ['QA', 'Test Plan', 'CI/CD', 'Coverage']
    },
    {
        id: 'DEPLOYMENT',
        title: 'Deployment Quick Start',
        subtitle: 'Local setup and deployment notes',
        phase: 'Phase 5: Operations & SRE',
        phaseNum: 5,
        filename: 'DEPLOYMENT.md',
        path: 'DEPLOYMENT.md',
        category: 'DevOps',
        tags: ['Deployment', 'Configuration'],
    },
    {
        id: '12_DEPLOYMENT_GUIDE',
        title: '12. Production Deployment Guide',
        subtitle: 'Multi-Stage Docker, Nginx Reverse Proxy & Postgres Setup',
        phase: 'Phase 5: Operations & SRE',
        phaseNum: 5,
        filename: '12_DEPLOYMENT_GUIDE.md',
        path: 'project_docs/12_DEPLOYMENT_GUIDE.md',
        category: 'DevOps',
        tags: ['Docker', 'Nginx', 'Postgres', 'SSL']
    },
    {
        id: '13_RUNBOOK',
        title: '13. SRE Operations Runbook',
        subtitle: 'Standard Operating Procedures & Incident Response (INC-001 - INC-006)',
        phase: 'Phase 5: Operations & SRE',
        phaseNum: 5,
        filename: '13_RUNBOOK.md',
        path: 'project_docs/13_RUNBOOK.md',
        category: 'SRE',
        tags: ['Runbook', 'Incidents', 'Alerts', 'Failover']
    },
    {
        id: '14_USER_MANUAL',
        title: '14. Comprehensive User Manual',
        subtitle: 'Devotee Onboarding, Temple Admin & Pandit Management',
        phase: 'Phase 6: Operations & Guides',
        phaseNum: 6,
        filename: '14_USER_MANUAL.md',
        path: 'project_docs/14_USER_MANUAL.md',
        category: 'User Guide',
        tags: ['User Manual', 'Admin Guide', 'Pandit Guide', 'FAQ']
    },
    {
        id: '15_MAINTENANCE_PLAN',
        title: '15. Maintenance & Disaster Recovery Plan',
        subtitle: 'Backup Intervals, Vacuum Cycles & Disaster Recovery SLAs',
        phase: 'Phase 6: Operations & Guides',
        phaseNum: 6,
        filename: '15_MAINTENANCE_PLAN.md',
        path: 'project_docs/15_MAINTENANCE_PLAN.md',
        category: 'Maintenance',
        tags: ['Maintenance', 'Disaster Recovery', 'Backups', 'SLA']
    },
    {
        id: '17_MONITORING_GUIDE',
        title: '17. Observability & Monitoring Guide',
        subtitle: 'Prometheus Metrics, OpenTelemetry Traces, Pino Logging & Grafana',
        phase: 'Phase 5: Operations & SRE',
        phaseNum: 5,
        filename: '17_MONITORING_GUIDE.md',
        path: 'project_docs/17_MONITORING_GUIDE.md',
        category: 'Monitoring',
        tags: ['Prometheus', 'Metrics', 'Tracing', 'Grafana']
    },
    {
        id: '18_TESTING_SUITE_GUIDE',
        title: '18. 10-Domain Testing Suite Guide',
        subtitle: 'Unit, Integration, Security, Pentest, Load, Stress, AI Eval',
        phase: 'Phase 4: Security & Testing',
        phaseNum: 4,
        filename: '18_TESTING_SUITE_GUIDE.md',
        path: 'project_docs/18_TESTING_SUITE_GUIDE.md',
        category: 'Testing',
        tags: ['Automated Tests', 'Security Testing', 'Load Testing', 'AI Evaluation']
    },
    {
        id: '19_PERFORMANCE_OPTIMIZATION',
        title: '19. Performance Optimization Architecture',
        subtitle: 'In-Memory DataCache, CDN Headers, Lazy Loading & DB Tuning',
        phase: 'Phase 6: Operations & Guides',
        phaseNum: 6,
        filename: '19_PERFORMANCE_OPTIMIZATION.md',
        path: 'project_docs/19_PERFORMANCE_OPTIMIZATION.md',
        category: 'Performance',
        tags: ['Caching', 'CDN', 'Optimization', 'Vite Bundle']
    },
    {
        id: '20_DOCUMENTATION_HUB',
        title: '20. Master Documentation Hub & Portal',
        subtitle: 'Central Directory & Navigation Matrix for All 21 Specifications',
        phase: 'Phase 6: Operations & Guides',
        phaseNum: 6,
        filename: '20_DOCUMENTATION_HUB.md',
        path: 'project_docs/20_DOCUMENTATION_HUB.md',
        category: 'Hub',
        tags: ['Master Index', 'Portal', 'Cross-References']
    },
    {
        id: '21_INFRASTRUCTURE_SECURITY',
        title: '21. Infrastructure Security Architecture',
        subtitle: 'Multi-AZ Cloudflare WAF, Private VPC Subnets, AWS KMS, HIDS',
        phase: 'Phase 4: Security & Testing',
        phaseNum: 4,
        filename: '21_INFRASTRUCTURE_SECURITY.md',
        path: 'project_docs/21_INFRASTRUCTURE_SECURITY.md',
        category: 'Security',
        tags: ['WAF', 'VPC', 'Perimeter', 'AWS KMS', 'HIDS']
    },
    {
        id: 'PATENT_SPECIFICATION',
        title: 'Algorithmic Patent Specification',
        subtitle: 'Formal Disclosures for 4 Proprietary Compute Engines',
        phase: 'Phase 2: Architecture & Algorithms',
        phaseNum: 2,
        filename: 'DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md',
        path: 'DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md',
        category: 'Patents',
        tags: ['Patent', 'Proof-of-Sankalpa', 'KarmicPath', 'Japa Sadhana']
    },
    {
        id: 'ARCHITECTURE',
        title: 'Clean Architecture Design Document',
        subtitle: 'Layered Service-Repository Pattern & Decoupled State Design',
        phase: 'Phase 2: Architecture & Algorithms',
        phaseNum: 2,
        filename: 'ARCHITECTURE.md',
        path: 'ARCHITECTURE.md',
        category: 'Architecture',
        tags: ['Clean Architecture', 'Decoupling', 'Repositories']
    }
];

// GET /api/docs — returns catalog of all specs
router.get('/', (_req, res) => {
    return standardResponse(res, 200, DOCS_CATALOG);
});

// GET /api/docs/:id — returns content of specific markdown spec
router.get('/:id', async (req, res, next) => {
    const docMeta = DOCS_CATALOG.find(d => d.id === req.params.id);
    if (!docMeta) {
        return errorResponse(res, 404, `Specification document '${req.params.id}' not found`);
    }

    const filePath = path.resolve(projectRoot, docMeta.path);

    try {
        const content = await readFile(filePath, 'utf8');
        return standardResponse(res, 200, {
            ...docMeta,
            content
        });
    } catch (err) {
        if (err.code === 'ENOENT') return errorResponse(res, 404, 'Document file is unavailable.');
        return next(err);
    }
});

export default router;
