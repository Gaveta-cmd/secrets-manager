# 🔐 Secrets Manager

[![Python](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask)](https://flask.palletsprojects.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![AES-256](https://img.shields.io/badge/Encryption-AES--256--GCM-green)](https://en.wikipedia.org/wiki/Galois/Counter_Mode)

Vault seguro para armazenamento, rotação automática e auditoria de secrets, com criptografia AES-256-GCM e dashboard web em tempo real.

## Screenshots

### Dashboard — Vault
![Vault Dashboard](docs/screenshots/vault-dashboard.png)

### Audit Trail
![Audit Log](docs/screenshots/audit-log.png)

## Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| **Vault Criptografado** | Armazenamento de secrets com AES-256-GCM (nonce de 12 bytes + tag de autenticação) |
| **Rotação Automática** | Scheduler em background que rotaciona secrets em intervalo configurável |
| **Rotação Manual** | Botão para rotacionar qualquer secret sob demanda |
| **Versionamento** | Cada rotação/update preserva a versão anterior na tabela `secret_versions` |
| **Audit Log Imutável** | Registro de todas as ações (CREATE, REVEAL, UPDATE, ROTATE, DELETE) com IP e timestamp |
| **Categorias** | Organização por tipo: `database`, `api_key`, `certificate`, `token`, `password`, `general` |
| **Reveal Seguro** | Decriptação sob demanda com registro no audit log |
| **Soft Delete** | Secrets são desativados, não apagados — mantendo integridade do audit log |
| **Dashboard em Tempo Real** | Stats cards, tabela de secrets, busca e aba de auditoria |

## Arquitetura

```
secrets-manager/
├── backend/
│   ├── app.py              # Flask API (rotas REST)
│   ├── crypto.py           # AES-256-GCM encrypt/decrypt
│   ├── database.py         # SQLite schema + conexão
│   ├── scheduler.py        # APScheduler para rotação automática
│   ├── config.py           # Configurações via .env
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx         # Dashboard principal
│   │   ├── api.ts          # Client HTTP tipado
│   │   └── components/
│   │       ├── StatsCards.tsx    # Cards de estatísticas
│   │       ├── SecretsTable.tsx  # Tabela de secrets com ações
│   │       ├── SecretModal.tsx   # Modal de criação
│   │       └── AuditLog.tsx     # Tabela de audit trail
│   ├── vite.config.ts
│   └── package.json
└── README.md
```

## Stack Técnica

| Camada | Tecnologia | Versão |
|---|---|---|
| Backend | Python | 3.12+ |
| Framework API | Flask | 3.1 |
| Criptografia | PyCryptodome (AES-256-GCM) | 3.21 |
| Scheduler | APScheduler | 3.11 |
| Banco de Dados | SQLite | 3 |
| Frontend | React | 19 |
| Linguagem | TypeScript | 5.8 |
| Build Tool | Vite | 8 |
| Estilização | Tailwind CSS | 4 |
| Ícones | Lucide React | — |

## API REST

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/secrets` | Listar secrets (filtros: `category`, `search`) |
| `POST` | `/api/secrets` | Criar secret criptografado |
| `GET` | `/api/secrets/:id` | Detalhes do secret (`?reveal=true` para decriptar) |
| `PUT` | `/api/secrets/:id` | Atualizar secret (gera nova versão se value mudar) |
| `DELETE` | `/api/secrets/:id` | Soft delete do secret |
| `POST` | `/api/secrets/:id/rotate` | Rotação manual do secret |
| `GET` | `/api/audit` | Audit log (filtros: `action`, `secret_id`, `limit`) |
| `GET` | `/api/stats` | Estatísticas do vault |

## Segurança

- **AES-256-GCM**: Criptografia autenticada com nonce aleatório de 12 bytes
- **Master Key derivada**: SHA-256 da chave mestra configurável via `.env`
- **Audit trail imutável**: Toda ação é registrada com timestamp e IP de origem
- **Soft delete**: Dados nunca são perdidos, apenas desativados
- **CORS configurável**: Proteção contra requisições cross-origin

## Instalação e Execução

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # Editar com sua master key
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5174` — o Vite faz proxy das chamadas `/api` para o Flask na porta 5000.

## Contexto

Este projeto faz parte de um portfólio de cybersecurity, demonstrando boas práticas de:
- Criptografia simétrica autenticada (AES-GCM)
- Gerenciamento seguro de credenciais
- Auditoria e rastreabilidade de acessos
- Rotação automática de secrets
- Desenvolvimento full stack seguro

---

Desenvolvido por **Davi Augusto** | [GitHub](https://github.com/Gaveta-cmd)
