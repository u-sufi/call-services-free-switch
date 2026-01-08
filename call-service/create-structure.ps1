# Enterprise Folder Structure Creation Script

$folders = @(
    # Core - Domain
    "src/core/domain/agent/entities",
    "src/core/domain/agent/value-objects",
    "src/core/domain/agent/interfaces",
    "src/core/domain/project/entities",
    "src/core/domain/project/value-objects",
    "src/core/domain/project/interfaces",
    "src/core/domain/cdr/entities",
    "src/core/domain/cdr/interfaces",
    "src/core/domain/contact/entities",
    "src/core/domain/contact/interfaces",
    
    # Core - Use Cases
    "src/core/use-cases/agent",
    "src/core/use-cases/project",
    "src/core/use-cases/cdr",
    "src/core/use-cases/contact",
    
    # Core - Exceptions
    "src/core/exceptions",
    
    # Infrastructure - Database
    "src/infrastructure/database/sequelize/models",
    "src/infrastructure/database/sequelize/repositories",
    "src/infrastructure/database/sequelize/migrations",
    "src/infrastructure/database/sequelize/seeders",
    "src/infrastructure/database/sequelize/config",
    "src/infrastructure/database/redis",
    
    # Infrastructure - External Services
    "src/infrastructure/external-services/freeswitch/esl",
    "src/infrastructure/external-services/freeswitch/xml",
    "src/infrastructure/external-services/freeswitch/config",
    "src/infrastructure/external-services/telnyx/config",
    "src/infrastructure/external-services/webhooks",
    
    # Infrastructure - Logging & Monitoring
    "src/infrastructure/logging",
    "src/infrastructure/monitoring/health",
    "src/infrastructure/monitoring/metrics",
    
    # Application - Modules
    "src/application/modules/agent/controllers",
    "src/application/modules/agent/dto/request",
    "src/application/modules/agent/dto/response",
    "src/application/modules/agent/services",
    "src/application/modules/project/controllers",
    "src/application/modules/project/dto/request",
    "src/application/modules/project/dto/response",
    "src/application/modules/project/services",
    "src/application/modules/cdr/controllers",
    "src/application/modules/cdr/dto/request",
    "src/application/modules/cdr/dto/response",
    "src/application/modules/cdr/services",
    "src/application/modules/contact/controllers",
    "src/application/modules/contact/dto/request",
    "src/application/modules/contact/dto/response",
    "src/application/modules/contact/services",
    "src/application/modules/freeswitch-integration/controllers",
    "src/application/modules/freeswitch-integration/dto",
    
    # Application - Auth
    "src/application/auth/guards",
    "src/application/auth/decorators",
    "src/application/auth/strategies",
    "src/application/auth/services",
    
    # Application - Admin
    "src/application/admin/controllers",
    
    # Shared
    "src/shared/common/constants",
    "src/shared/common/enums",
    "src/shared/common/types",
    "src/shared/common/interfaces",
    "src/shared/dto",
    "src/shared/decorators",
    "src/shared/filters",
    "src/shared/interceptors",
    "src/shared/pipes",
    "src/shared/guards",
    "src/shared/middleware",
    "src/shared/utils/crypto",
    "src/shared/utils/parsers",
    "src/shared/utils/validators",
    "src/shared/utils/helpers",
    
    # Config
    "src/config",
    
    # Tests
    "test/unit/core/use-cases",
    "test/unit/application",
    "test/unit/infrastructure",
    "test/integration",
    "test/e2e",
    "test/fixtures",
    
    # Docs
    "docs/api",
    "docs/architecture/diagrams",
    "docs/architecture/decisions",
    "docs/guides",
    
    # Scripts
    "scripts"
)

Write-Host "Creating enterprise folder structure..." -ForegroundColor Green

foreach ($folder in $folders) {
    $path = Join-Path $PSScriptRoot $folder
    if (!(Test-Path $path)) {
        New-Item -ItemType Directory -Force -Path $path | Out-Null
        Write-Host "✓ Created: $folder" -ForegroundColor Gray
    } else {
        Write-Host "- Exists: $folder" -ForegroundColor DarkGray
    }
}

Write-Host ""
Write-Host "Folder structure created successfully!" -ForegroundColor Green
Write-Host "Total folders: $($folders.Count)" -ForegroundColor Cyan

