"""Neon configuration and connection management for LedgerLens.

Supports both SQLite (local development) and Neon Postgres (production).
All configuration comes from environment variables — no hardcoded secrets.
"""

import os
from typing import Optional, Dict, Any
from urllib.parse import urlparse


class NeonConfig:
    """Neon configuration loaded from environment variables."""

    def __init__(self):
        # Database backend selector
        self.db_backend = os.getenv("DB_BACKEND", "sqlite").lower()

        # Neon Postgres connection
        self.neon_api_key = os.getenv("NEON_API_KEY")
        self.neon_project_id = os.getenv("NEON_PROJECT_ID")
        self.neon_branch_id = os.getenv("NEON_BRANCH_ID")
        self.database_url = os.getenv("DATABASE_URL")

        # Neon Auth
        self.neon_auth_secret = os.getenv("NEON_AUTH_SECRET")
        self.neon_auth_issuer_url = os.getenv("NEON_AUTH_ISSUER_URL")

        # Neon AI Gateway
        self.neon_ai_gateway_url = os.getenv("NEON_AI_GATEWAY_URL")
        self.neon_ai_gateway_key = os.getenv("NEON_AI_GATEWAY_KEY")

        # Neon Functions
        self.neon_functions_url = os.getenv("NEON_FUNCTIONS_URL")

        # Neon Object Storage
        self.neon_object_storage_bucket = os.getenv("NEON_OBJECT_STORAGE_BUCKET")
        self.neon_object_storage_access_key = os.getenv("NEON_OBJECT_STORAGE_ACCESS_KEY")
        self.neon_object_storage_secret_key = os.getenv("NEON_OBJECT_STORAGE_SECRET_KEY")

        # Neon Realtime
        self.neon_realtime_url = os.getenv("NEON_REALTIME_URL")

        # Local fallback paths
        self.local_db_path = os.getenv("LEDGERLENS_DB", None)
        if self.local_db_path is None:
            # Try backend/data/ first (when run from root), then root/data/ (when run from backend/)
            backend_data = os.path.join(os.path.dirname(__file__), "data", "bank_ledger.db")
            root_data = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "bank_ledger.db")
            if os.path.exists(backend_data):
                self.local_db_path = backend_data
            elif os.path.exists(root_data):
                self.local_db_path = root_data
            else:
                self.local_db_path = backend_data  # Default to backend/data for new installs

    @property
    def is_neon_enabled(self) -> bool:
        """Check if Neon Postgres is configured and selected."""
        return self.db_backend == "neon" and self.database_url is not None

    @property
    def is_auth_configured(self) -> bool:
        """Check if Neon Auth is configured."""
        return bool(self.neon_auth_secret and self.neon_auth_issuer_url)

    @property
    def is_ai_gateway_configured(self) -> bool:
        """Check if Neon AI Gateway is configured."""
        return bool(self.neon_ai_gateway_url and self.neon_ai_gateway_key)

    @property
    def is_object_storage_configured(self) -> bool:
        """Check if Neon Object Storage is configured."""
        return bool(
            self.neon_object_storage_bucket
            and self.neon_object_storage_access_key
            and self.neon_object_storage_secret_key
        )

    def get_database_url(self) -> str:
        """Get the database URL. Returns Neon URL if configured, otherwise local SQLite path."""
        if self.is_neon_enabled:
            return self.database_url
        return self.local_db_path

    def get_neon_connection_params(self) -> Optional[Dict[str, Any]]:
        """Get parsed connection parameters from DATABASE_URL for Neon Postgres."""
        if not self.database_url:
            return None

        parsed = urlparse(self.database_url)
        return {
            "host": parsed.hostname,
            "port": parsed.port or 5432,
            "database": parsed.path.lstrip("/") if parsed.path else "neondb",
            "user": parsed.username,
            "password": parsed.password,
            "sslmode": "require",
        }

    def validate(self) -> list[str]:
        """Validate configuration and return list of missing required values."""
        missing = []

        if self.db_backend == "neon":
            if not self.database_url:
                missing.append("DATABASE_URL (required when DB_BACKEND=neon)")
            if not self.neon_project_id:
                missing.append("NEON_PROJECT_ID")
            if not self.neon_api_key:
                missing.append("NEON_API_KEY")

        return missing

    def __repr__(self) -> str:
        return (
            f"NeonConfig(db_backend={self.db_backend}, "
            f"neon_enabled={self.is_neon_enabled}, "
            f"auth={self.is_auth_configured}, "
            f"ai_gateway={self.is_ai_gateway_configured})"
        )


# Global config instance
neon_config = NeonConfig()


def get_config() -> NeonConfig:
    """Get the global Neon configuration instance."""
    return neon_config


def validate_config() -> list[str]:
    """Validate the Neon configuration. Returns list of missing required values."""
    return neon_config.validate()
